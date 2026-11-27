"""The transport: one request to the Headwaters API, with its retries, waits and
error mapping, on httpx."""

from __future__ import annotations

import asyncio
import json
import os
import time
from typing import Any, AsyncIterator, Awaitable, Callable, Generic, Mapping, Optional, TypeVar

import httpx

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


class AsyncCore:
    """The transport. ``hw.core`` reaches it, for a route this package has no method for yet."""

    def __init__(
        self,
        *,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        timeout: Optional[float] = None,
        max_retries: Optional[int] = None,
        default_headers: Optional[Mapping[str, str]] = None,
        session: Optional[str] = None,
        http_client: Optional[httpx.AsyncClient] = None,
    ) -> None:
        key = (api_key or "").strip() or os.environ.get("HEADWATERS_API_KEY", "").strip()
        if not key:
            raise HeadwatersError(0, "No API key: pass api_key, or set the HEADWATERS_API_KEY environment variable.")
        self._key = Secret(key)
        self.base_url = (base_url or os.environ.get("HEADWATERS_BASE_URL", "").strip() or DEFAULT_BASE_URL).rstrip("/")
        # the API root, without /v1: routes are written in full (/v1/states, /auth/me)
        self._root = strip_v1(self.base_url)
        self.timeout = DEFAULT_TIMEOUT if timeout is None else float(timeout)
        self.max_retries = DEFAULT_MAX_RETRIES if max_retries is None else int(max_retries)
        self.session = (session or "").strip() or None
        self._default_headers = dict(default_headers or {})
        self._own_http = http_client is None
        self._http = http_client or httpx.AsyncClient(follow_redirects=True)
        #: Waits sat out, for tests and logs: (seconds, why), why being rate_limit, warm_up or retry.
        self.on_wait: Optional[OnWait] = None
        self._sleep: Callable[[float], Awaitable[None]] = asyncio.sleep
        self._now: Callable[[], float] = time.time

    def __repr__(self) -> str:
        return f"AsyncCore(base_url={self.base_url!r}, timeout={self.timeout!r}, max_retries={self.max_retries!r}, api_key='[redacted]')"

    async def close(self) -> None:
        if self._own_http:
            await self._http.aclose()

    def _headers(self, req: Req, accept: Optional[str]) -> dict[str, str]:
        h = {
            "Accept": accept or "application/json",
            "User-Agent": f"headwaters-ai-python/{__version__}",
            **self._default_headers,
            **dict((req.options or {}).get("headers", {})),
        }
        # the key is set last, so no header passed in can replace it
        for k in [k for k in h if k.lower() == "authorization"]:
            del h[k]
        h["Authorization"] = f"Bearer {self._key.get()}"
        if req.body is not UNSET and req.files is None:
            h["Content-Type"] = "application/json"
        if self.session and req.path.startswith("/v1/states"):
            h["X-Headwaters-Session"] = self.session
        return h

    def _wait(self, seconds: float, why: str) -> None:
        if self.on_wait is not None:
            self.on_wait(seconds, why)

    async def send(self, req: Req, accept: Optional[str] = None) -> httpx.Response:
        """Send a request and give back the streamed Response once it is ok, after the
        waits and retries. A refusal is raised as a HeadwatersError."""
        opts = req.options or {}
        max_retries = opts.get("max_retries", self.max_retries)
        timeout = float(opts.get("timeout", self.timeout))
        idempotent = req.method in IDEMPOTENT
        url = build_url(self._root, req.path, req.query)
        where = req.where
        retries = 0
        rate_waited = False
        warm_waited = 0

        while True:
            content = None
            if req.body is not UNSET and req.files is None:
                content = httpx_json(req.body)
            request = self._http.build_request(
                req.method,
                url,
                headers=self._headers(req, accept),
                content=content,
                files=req.files,
                timeout=httpx.Timeout(timeout),
            )
            try:
                resp = await self._http.send(request, stream=True)
            except httpx.TimeoutException:
                raise HeadwatersError(
                    0, f"Timed out after {fmt_seconds(timeout)} ({req.method} {req.path}).", request=where
                ) from None
            except httpx.TransportError as err:
                if idempotent and retries < max_retries:
                    s = backoff(retries)
                    retries += 1
                    self._wait(s, "retry")
                    await self._sleep(s)
                    continue
                why = str(err) or type(err).__name__
                raise HeadwatersError(
                    0, f"Could not reach {origin(self.base_url)} ({why}) for {req.method} {req.path}.", request=where
                ) from None

            if resp.is_success:
                return resp

            retry_after = parse_retry_after(resp.headers.get("retry-after"))
            try:
                text = (await resp.aread()).decode("utf-8", "replace")
            except httpx.HTTPError:
                text = ""
            finally:
                await resp.aclose()

            # The per-minute rate limit refuses before any work, so waiting the server's
            # number out and asking once more is safe for any method.
            if resp.status_code == 429 and not rate_waited:
                wait = rate_limit_wait(retry_after, text)
                if wait is not None:
                    rate_waited = True
                    self._wait(wait, "rate_limit")
                    await self._sleep(wait)
                    continue
            # A 503 that names a wait is refused before any work too (a model warming up).
            if (
                resp.status_code == 503
                and retry_after is not None
                and warm_waited + retry_after <= MAX_WARM_UP_WAIT_S
                and retries < max_retries
            ):
                body = parse_json(text)
                if not (isinstance(body, dict) and body.get("retryable") is False):
                    retries += 1
                    warm_waited += retry_after
                    self._wait(retry_after, "warm_up")
                    await self._sleep(retry_after)
                    continue
            if resp.status_code >= 500 and idempotent and retries < max_retries:
                s = float(min(retry_after, MAX_WARM_UP_WAIT_S)) if retry_after is not None else backoff(retries)
                retries += 1
                self._wait(s, "retry")
                await self._sleep(s)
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

    async def request(self, req: Req) -> Any:
        """A JSON request: the parsed body, or None for an empty one."""
        resp = await self.send(req)
        try:
            text = (await resp.aread()).decode("utf-8", "replace")
        except httpx.TimeoutException:
            raise HeadwatersError(
                0, f"Timed out reading the answer ({req.method} {req.path}).", request=req.where
            ) from None
        except httpx.TransportError as err:
            raise HeadwatersError(
                0, f"The connection closed while reading the answer ({err}) for {req.method} {req.path}.", request=req.where
            ) from None
        finally:
            await resp.aclose()
        return read_answer(text, resp.headers.get("x-headwaters-held"), req.check_held, req.where)

    async def stream(self, req: Req, parse: Callable[[Any], T]) -> AsyncStream[T]:
        """A request whose answer is server-sent events."""
        resp = await self.send(req, "text/event-stream")
        return AsyncStream(resp, parse)

    def state_path(self, state_id: str, route: str = "") -> str:
        """A path under /v1/states/{id}."""
        return f"/v1/states/{seg(state_id)}{route}"


def httpx_json(body: Any) -> bytes:
    return json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


class AsyncStream(Generic[T]):
    """A streamed answer: iterate it. Each item is one event's data, parsed; ``[DONE]``
    ends it. ``headers`` are the response's headers. Close it, or use it in a
    ``with`` block, to stop early."""

    def __init__(self, resp: httpx.Response, parse: Callable[[Any], T]) -> None:
        self._resp = resp
        self._parse = parse
        self._used = False
        self.headers = resp.headers

    async def events(self) -> AsyncIterator[ServerSentEvent]:
        """Each event, unparsed, with its ``event`` name: for the formats that name them."""
        if self._used:
            raise RuntimeError("A stream can be read once.")
        self._used = True
        dec = SSEDecoder()
        try:
            async for chunk in self._resp.aiter_bytes():
                for ev in dec.feed(chunk):
                    yield ev
            for ev in dec.finish():
                yield ev
        finally:
            await self._resp.aclose()

    async def __aiter__(self) -> AsyncIterator[T]:
        async for ev in self.events():
            if ev.data == "[DONE]":
                return
            parsed = parse_json(ev.data)
            if parsed is BAD:
                continue
            yield self._parse(parsed)

    async def close(self) -> None:
        """Stop reading, and close the connection."""
        await self._resp.aclose()

    async def __aenter__(self) -> AsyncStream[T]:
        return self

    async def __aexit__(self, *exc: object) -> None:
        await self.close()


class AsyncPager(Generic[P, T]):
    """A list that pages. ``page()`` is the first page; iterating it gives every item on
    every page; ``all()`` gives them as one list."""

    def __init__(
        self,
        fetch_page: Callable[[Optional[str]], Awaitable[P]],
        items_of: Callable[[P], list[T]],
        next_of: Callable[[P], Optional[str]],
        max_pages: int = 1000,
    ) -> None:
        self._fetch = fetch_page
        self._items_of = items_of
        self._next_of = next_of
        self._max_pages = max_pages
        self._first: Optional[P] = None

    async def page(self) -> P:
        """The first page."""
        if self._first is None:
            self._first = await self._fetch(None)
        return self._first

    # async-only-start
    def __await__(self) -> Any:
        return self.page().__await__()

    # async-only-end

    async def __aiter__(self) -> AsyncIterator[T]:
        page = await self.page()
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
            page = await self._fetch(nxt)

    async def all(self) -> list[T]:
        """Every item on every page, as one list."""
        return [x async for x in self]
