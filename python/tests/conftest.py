"""The mock API: a respx route that records what is SENT and answers from a list of
replies in order (the last one repeats). Every test runs on the sync client and on
the async one; ``run`` drives either."""

from __future__ import annotations

import asyncio
import inspect
import json
from dataclasses import dataclass
from typing import Any, Callable, Iterator, Optional, Union
from urllib.parse import parse_qs

import httpx
import pytest
import respx

from headwaters_ai import AsyncHeadwaters, Headwaters

KEY = "hw_test_secret_key_0123456789"


@dataclass
class Sent:
    method: str
    url: httpx.URL
    path: str
    query: dict[str, Union[str, list[str]]]
    headers: httpx.Headers
    body: Any
    raw: bytes


Reply = Union[httpx.Response, Callable[[Sent], httpx.Response], Exception]


def json_reply(data: Any, status: int = 200, headers: Optional[dict[str, str]] = None) -> httpx.Response:
    return httpx.Response(status, json=data, headers=headers or {})


class Chunks(httpx.SyncByteStream, httpx.AsyncByteStream):
    """A body that arrives in the chunks given, for both clients."""

    def __init__(self, chunks: list[bytes]) -> None:
        self.chunks = chunks

    def __iter__(self) -> Iterator[bytes]:
        yield from self.chunks

    async def __aiter__(self):  # type: ignore[no-untyped-def,override]
        for c in self.chunks:
            yield c


def sse(chunks: list[Union[str, bytes]], headers: Optional[dict[str, str]] = None) -> httpx.Response:
    raw = [c.encode() if isinstance(c, str) else c for c in chunks]
    return httpx.Response(200, headers={"content-type": "text/event-stream", **(headers or {})}, stream=Chunks(raw))


def _copy(r: httpx.Response) -> httpx.Response:
    if isinstance(r.stream, Chunks):
        return httpx.Response(r.status_code, headers=r.headers, stream=Chunks(list(r.stream.chunks)))
    return httpx.Response(r.status_code, headers=r.headers, content=r.content)


def run(x: Any) -> Any:
    """The result of a call on either client."""
    if inspect.isawaitable(x):

        async def go() -> Any:
            return await x

        return asyncio.run(go())
    return x


def collect(it: Any) -> list[Any]:
    """Every item of a stream or a pager, on either client."""
    if hasattr(it, "__aiter__"):

        async def go() -> list[Any]:
            return [x async for x in it]

        return asyncio.run(go())
    return list(it)


def refusal(fn: Callable[[], Any]) -> Any:
    from headwaters_ai import HeadwatersError

    with pytest.raises(HeadwatersError) as ei:
        run(fn())
    return ei.value


class Api:
    """What the client sent, and how it was answered."""

    def __init__(self, router: respx.MockRouter, kind: str) -> None:
        self.router = router
        self.kind = kind
        self.sent: list[Sent] = []
        self.waits: list[tuple[float, str]] = []
        self.clock = 1_000_000.0
        self.replies: list[Reply] = [json_reply({})]
        self._i = 0
        router.route().mock(side_effect=self._answer)

    def _answer(self, request: httpx.Request) -> httpx.Response:
        raw = request.read()
        body: Any = None
        if raw:
            try:
                body = json.loads(raw)
            except ValueError:
                body = raw
        q = {k: (v if len(v) > 1 else v[0]) for k, v in parse_qs(request.url.query.decode(), keep_blank_values=True).items()}
        s = Sent(request.method, request.url, request.url.path, q, request.headers, body, raw)
        self.sent.append(s)
        r = self.replies[min(self._i, len(self.replies) - 1)]
        self._i += 1
        if isinstance(r, Exception):
            raise r
        if callable(r):
            return r(s)
        return _copy(r)

    @property
    def last(self) -> Sent:
        return self.sent[-1]

    def client(self, replies: Optional[list[Reply]] = None, **opts: Any) -> Any:
        """A client of this test's kind, answered by ``replies``. Waits are recorded, not slept."""
        if replies is not None:
            self.replies = replies
            self._i = 0
        self.sent.clear()
        opts.setdefault("api_key", KEY)
        opts.setdefault("max_retries", 2)
        hw: Any = Headwaters(**opts) if self.kind == "sync" else AsyncHeadwaters(**opts)
        api = self

        def now() -> float:
            return api.clock

        def on_wait(s: float, why: str) -> None:
            api.waits.append((s, why))

        hw.core.on_wait = on_wait
        hw.core._now = now
        if self.kind == "sync":

            def sleep(s: float) -> None:
                api.clock += s

            hw.core._sleep = sleep
        else:

            async def asleep(s: float) -> None:
                api.clock += s

            hw.core._sleep = asleep
        return hw


@pytest.fixture(params=["sync", "async"])
def api(request: pytest.FixtureRequest) -> Iterator[Api]:
    with respx.mock(assert_all_called=False) as router:
        yield Api(router, request.param)


@pytest.fixture(autouse=True)
def _no_env(monkeypatch: pytest.MonkeyPatch) -> None:
    """The machine's own settings never reach a test."""
    monkeypatch.delenv("HEADWATERS_API_KEY", raising=False)
    monkeypatch.delenv("HEADWATERS_BASE_URL", raising=False)
