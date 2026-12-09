# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.
"""The transport: one request to the Headwaters API, with its retries, waits and
error mapping, on httpx."""

from __future__ import annotations

import json
import math
import os
import time
from typing import Any, Iterator, Callable, Generic, Mapping, Optional, TypeVar

import httpx

from .._causal import parse_causal_state_header
from .._errors import MAX_WARM_UP_WAIT_S, HeadwatersError, parse_retry_after, rate_limit_wait
from .._shared import (
    BAD,
    DEFAULT_BASE_URL,
    DEFAULT_MAX_RETRIES,
    DEFAULT_TIMEOUT,
    IDEMPOTENT,
    UNSET,
    Req,
    Secret,
    ServerSentEvent,
    SSEDecoder,
    backoff,
    build_url,
    check_base_url,
    fmt_seconds,
    origin,
    parse_json,
    read_answer,
    refusal,
    seg,
    strip_v1,
)
from .._version import __version__

T = TypeVar("T")
P = TypeVar("P")

OnWait = Callable[[float, str], None]


class Core:
    """The transport. ``hw.core`` reaches it, for a route this package has no method for yet."""

    def __init__(
        self,
        *,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        timeout: Optional[float] = None,
        max_retries: Optional[int] = None,
        default_headers: Optional[Mapping[str, str]] = None,
        agent: Optional[str] = None,
        http_client: Optional[httpx.Client] = None,
    ) -> None:
        key = (api_key or "").strip() or os.environ.get("HEADWATERS_API_KEY", "").strip()
        if not key:
            raise HeadwatersError(0, "No API key: pass api_key, or set the HEADWATERS_API_KEY environment variable.")
        self._key = Secret(key)
        self.base_url = check_base_url(base_url or os.environ.get("HEADWATERS_BASE_URL", "").strip() or DEFAULT_BASE_URL)
        # the API root, without /v1: routes are written in full (/v1/states, /auth/me)
        self._root = strip_v1(self.base_url)
        self.timeout = DEFAULT_TIMEOUT if timeout is None else float(timeout)
        self.max_retries = DEFAULT_MAX_RETRIES if max_retries is None else int(max_retries)
        self.agent = (agent or "").strip() or None
        self._default_headers = dict(default_headers or {})
        self._own_http = http_client is None
        # a redirect would carry the body and headers to wherever it points, or turn a POST into a GET
        self._http = http_client or httpx.Client(follow_redirects=False)
        #: Waits sat out, for tests and logs: (seconds, why), why being rate_limit, warm_up or retry.
        self.on_wait: Optional[OnWait] = None
        self._sleep: Callable[[float], None] = time.sleep
        self._now: Callable[[], float] = time.time

    def __repr__(self) -> str:
        return f"Core(base_url={self.base_url!r}, timeout={self.timeout!r}, max_retries={self.max_retries!r}, api_key='[redacted]')"

    def close(self) -> None:
        if self._own_http:
            self._http.close()

    def _headers(self, req: Req, accept: Optional[str]) -> dict[str, str]:
        # header names are case-insensitive on the wire: each one is set once, whatever its case
        h: dict[str, str] = {"Accept": "application/json", "User-Agent": f"headwaters-ai-python/{__version__}"}
        for k, v in [*self._default_headers.items(), *dict((req.options or {}).get("headers", {})).items()]:
            put_header(h, k, v)
        # the key is set last, so no header passed in can replace it
        put_header(h, "Authorization", f"Bearer {self._key.get()}")
        if accept:
            put_header(h, "Accept", accept)
        if req.body is not UNSET and req.files is None:
            put_header(h, "Content-Type", "application/json")
        # the author of what a call writes: state writes, and what an inference call that names
        # a causal state writes into its log
        if self.agent:
            put_header(h, "X-Headwaters-Agent", self.agent)
        return h

    def _timeout(self, req: Req) -> float:
        """The request's whole time, in seconds: ``options={"timeout": None}`` is no limit."""
        opts = req.options or {}
        t = opts["timeout"] if "timeout" in opts else self.timeout
        return math.inf if t is None else float(t)

    def _timed_out(self, req: Req, timeout: float, why: str = "") -> HeadwatersError:
        return HeadwatersError(0, f"Timed out after {fmt_seconds(timeout)} ({req.method} {req.path}){why}.", request=req.where)

    def _pause(self, seconds: float, why: str, req: Req, timeout: float, deadline: float) -> None:
        """Sit out a wait, unless it would end past the deadline: then the request is given up on now."""
        if self._now() + seconds > deadline:
            raise self._timed_out(req, timeout, f": a wait of {fmt_seconds(seconds)} before asking again would pass it")
        self._wait(seconds, why)
        self._sleep(seconds)

    def _wait(self, seconds: float, why: str) -> None:
        if self.on_wait is not None:
            self.on_wait(seconds, why)

    def send(self, req: Req, accept: Optional[str] = None, deadline: Optional[float] = None) -> httpx.Response:
        """Send a request and give back the streamed Response once it is ok, after the
        waits and retries. A refusal is raised as a HeadwatersError. The timeout is one
        deadline for all of it: every attempt, and every wait between them."""
        opts = req.options or {}
        max_retries = opts.get("max_retries", self.max_retries)
        timeout = self._timeout(req)
        if deadline is None:
            deadline = self._now() + timeout
        idempotent = req.method in IDEMPOTENT
        url = build_url(self._root, req.path, req.query)
        where = req.where
        retries = 0
        rate_waited = False
        warm_waited = 0

        while True:
            left = deadline - self._now()
            if left <= 0:
                raise self._timed_out(req, timeout)
            content = None
            if req.body is not UNSET and req.files is None:
                content = httpx_json(req.body)
            request = self._http.build_request(
                req.method,
                url,
                headers=self._headers(req, accept),
                content=content,
                files=req.files,
                # each phase gets what is left of the deadline (none when there is no limit)
                timeout=httpx.Timeout(None if math.isinf(left) else left),
            )
            try:
                resp = self._http.send(request, stream=True, follow_redirects=False)
            except httpx.TimeoutException:
                raise self._timed_out(req, timeout) from None
            except httpx.TransportError as err:
                if idempotent and retries < max_retries:
                    s = backoff(retries)
                    retries += 1
                    self._pause(s, "retry", req, timeout, deadline)
                    continue
                why = str(err) or type(err).__name__
                raise HeadwatersError(
                    0, f"Could not reach {origin(self.base_url)} ({why}) for {req.method} {req.path}.", request=where
                ) from None

            if resp.is_success:
                return resp

            retry_after = parse_retry_after(resp.headers.get("retry-after"))
            try:
                text = (resp.read()).decode("utf-8", "replace")
            except httpx.HTTPError:
                text = ""
            finally:
                resp.close()

            # The per-minute rate limit refuses before any work, so waiting the server's
            # number out and asking once more is safe for any method.
            if resp.status_code == 429 and not rate_waited:
                wait = rate_limit_wait(retry_after, text)
                if wait is not None:
                    rate_waited = True
                    self._pause(wait, "rate_limit", req, timeout, deadline)
                    continue
            # A 503 that names a wait. A GET, PUT or DELETE is sent again unless the body says
            # `retryable: false`. A POST or PATCH may already have charged or written when a
            # handler fails part way, so it is sent again only when the server marks the refusal
            # as made before any work (`retryable: true`: a model warming up, the account check).
            if (
                resp.status_code == 503
                and retry_after is not None
                and warm_waited + retry_after <= MAX_WARM_UP_WAIT_S
                and retries < max_retries
            ):
                body = parse_json(text)
                mark = body.get("retryable") if isinstance(body, dict) else None
                if (mark is not False) if idempotent else (mark is True):
                    retries += 1
                    warm_waited += retry_after
                    self._pause(retry_after, "warm_up", req, timeout, deadline)
                    continue
            if resp.status_code >= 500 and idempotent and retries < max_retries:
                s = float(min(retry_after, MAX_WARM_UP_WAIT_S)) if retry_after is not None else backoff(retries)
                retries += 1
                self._pause(s, "retry", req, timeout, deadline)
                continue
            raise refusal(
                resp.status_code,
                resp.reason_phrase,
                resp.headers.get("content-type", ""),
                text,
                retry_after,
                self.base_url,
                where,
            )

    def request(self, req: Req) -> Any:
        """A JSON request: the parsed body, or None for an empty one. The timeout is one
        deadline over the attempts, the waits and the reading of the answer: the keep-alive
        spaces a held request is sent do not extend it."""
        timeout = self._timeout(req)
        deadline = self._now() + timeout
        resp = self.send(req, deadline=deadline)
        try:
            chunks: list[bytes] = []
            for chunk in resp.iter_bytes():
                chunks.append(chunk)
                if self._now() > deadline:
                    raise self._timed_out(req, timeout, " while the answer was read")
            text = b"".join(chunks).decode("utf-8", "replace")
        except httpx.TimeoutException:
            raise self._timed_out(req, timeout, " while the answer was read") from None
        except httpx.TransportError as err:
            raise HeadwatersError(
                0, f"The connection closed while reading the answer ({err}) for {req.method} {req.path}.", request=req.where
            ) from None
        finally:
            resp.close()
        data = read_answer(text, resp.headers.get("x-headwaters-held"), req.check_held, req.where)
        # the chat formats carry what was read from a causal state in a header only: give it on the body too
        read = parse_causal_state_header(resp.headers.get("headwaters-causal-state"))
        if read and isinstance(data, dict) and "causal_state" not in data:
            data["causal_state"] = read
        return data

    def stream(self, req: Req, parse: Callable[[Any], T]) -> Stream[T]:
        """A request whose answer is server-sent events. The timeout is a deadline for the
        answer to begin; while the stream is read, what was left of it is the longest silence
        allowed between two chunks."""
        resp = self.send(req, "text/event-stream")
        return Stream(resp, parse)

    def state_path(self, state_id: str, route: str = "") -> str:
        """A path under /v1/states/{id}."""
        return f"/v1/states/{seg(state_id)}{route}"


def put_header(h: dict[str, str], name: str, value: str) -> None:
    """Set a header, replacing one of the same name in any case."""
    for k in [k for k in h if k.lower() == name.lower()]:
        del h[k]
    h[name] = value


def httpx_json(body: Any) -> bytes:
    return json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


class Stream(Generic[T]):
    """A streamed answer: iterate it. Each item is one event's data, parsed; ``[DONE]``
    ends it. ``headers`` are the response's headers. Close it, or use it in a
    ``with`` block, to stop early."""

    def __init__(self, resp: httpx.Response, parse: Callable[[Any], T]) -> None:
        self._resp = resp
        self._parse = parse
        self._used = False
        self.headers = resp.headers

    @property
    def causal_state(self) -> Optional[dict[str, int]]:
        """What the server read from a causal state named on the request (the
        ``Headwaters-Causal-State`` header), or None when none was named. What the stream
        produces is written to the state's log when it ends; a stream stopped part way writes
        nothing."""
        return parse_causal_state_header(self.headers.get("headwaters-causal-state"))

    def events(self) -> Iterator[ServerSentEvent]:
        """Each event, unparsed, with its ``event`` name: for the formats that name them."""
        if self._used:
            raise RuntimeError("A stream can be read once.")
        self._used = True
        dec = SSEDecoder()
        try:
            for chunk in self._resp.iter_bytes():
                for ev in dec.feed(chunk):
                    yield ev
            for ev in dec.finish():
                yield ev
        finally:
            self._resp.close()

    def __iter__(self) -> Iterator[T]:
        for ev in self.events():
            if ev.data == "[DONE]":
                return
            parsed = parse_json(ev.data)
            if parsed is BAD:
                continue
            yield self._parse(parsed)

    def close(self) -> None:
        """Stop reading, and close the connection."""
        self._resp.close()

    def __enter__(self) -> Stream[T]:
        return self

    def __exit__(self, *exc: object) -> None:
        self.close()


class Pager(Generic[P, T]):
    """A list that pages. ``page()`` is the first page; iterating it gives every item on
    every page; ``all()`` gives them as one list."""

    def __init__(
        self,
        fetch_page: Callable[[Optional[str]], P],
        items_of: Callable[[P], list[T]],
        next_of: Callable[[P], Optional[str]],
        max_pages: int = 1000,
    ) -> None:
        self._fetch = fetch_page
        self._items_of = items_of
        self._next_of = next_of
        self._max_pages = max_pages
        self._first: Optional[P] = None

    def page(self) -> P:
        """The first page."""
        if self._first is None:
            self._first = self._fetch(None)
        return self._first

    def __iter__(self) -> Iterator[T]:
        page = self.page()
        seen: set[str] = set()
        n = 1
        while True:
            for item in self._items_of(page):
                yield item
            nxt = self._next_of(page)
            # a cursor that repeats, or a server that never stops claiming more, must not spin forever
            if not nxt or nxt in seen or n >= self._max_pages:
                return
            seen.add(nxt)
            n += 1
            page = self._fetch(nxt)

    def all(self) -> list[T]:
        """Every item on every page, as one list."""
        return [x for x in self]
