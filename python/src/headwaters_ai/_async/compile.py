from __future__ import annotations

from typing import Any, Awaitable, Callable, List, Mapping, Optional, Sequence, Union

from .._errors import CompileStopped, CompileWaitTimeout
from .._progress import CompileProgress, progress_of, seconds_until
from .._shared import Req, RequestOptions, as_model, as_models, dump, seg
from ..types import (
    CompileDocument,
    CompileDocumentCreateParams,
    CompileDocumentEditParams,
    CompileDocumentMakeResult,
    CompileStatus,
    CompileThread,
    CompileThreadCreateParams,
    CompileThreadEditParams,
    CompileThreadFull,
    CompileThreadListItem,
    CompileThreadMakeResult,
    CompileThreadMessage,
    JSONObject,
)
from ._core import AsyncCore

OnProgress = Callable[[CompileProgress], None]


def _obj(x: Any) -> JSONObject:
    return x if isinstance(x, dict) else {}


def _make_body(rush: Optional[bool], extra: Optional[Mapping[str, Any]]) -> dict[str, Any]:
    body: dict[str, Any] = {} if rush is None else {"rush": rush}
    body.update(extra or {})
    return body


async def _wait_for(
    core: AsyncCore,
    read: Callable[[], Awaitable[CompileStatus]],
    on_progress: Optional[OnProgress],
    interval: float,
    max_interval: float,
    timeout: float,
    starts_at: Optional[str],
) -> CompileStatus:
    """Read a compile's status until it is compiled, with a growing wait between
    reads. Raises CompileStopped when it fails with no retries left or is paused,
    and CompileWaitTimeout when the wait runs out (the compile goes on)."""
    start = core._now()
    deadline = start + timeout + seconds_until(starts_at, start)
    last = ""
    while True:
        data = await read()
        d = data.model_dump(mode="json")
        p = progress_of(d)
        if p.status == "queued":
            now = core._now()
            wait = seconds_until(p.starts_at, now)
            if wait > 0:
                deadline = max(deadline, now + wait + timeout)
        line = p.line()
        if line != last:
            last = line
            if on_progress is not None:
                on_progress(p)
        if p.status == "compiled":
            return data
        # while `finishing` the server is still retrying on its own, so a failure is waited through
        if p.status == "failed" and p.finishing is not True:
            why = p.stall_reason or d.get("error_code") or "no reason given"
            raise CompileStopped("failed", f"Compile failed: {why}. It is out of automatic retries.", d)
        if p.status == "paused":
            raise CompileStopped("paused", "Compile is paused, and nothing moves until it is resumed: call make again.", d)
        if core._now() + interval > deadline:
            raise CompileWaitTimeout(timeout, p.status)
        await core._sleep(interval)
        interval = min(interval * 1.5, max_interval)


class AsyncDocuments:
    """Documents: one voice, compiled into its face."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def create(
        self, body: Union[CompileDocumentCreateParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> CompileDocument:
        """Add a document to a face. It compiles when you call make."""
        data = await self._core.request(Req("POST", "/v1/compile/documents", body=dump(body), options=options))
        return as_model(CompileDocument, data)

    async def list(self, *, alias: Optional[str] = None, options: Optional[RequestOptions] = None) -> List[CompileDocument]:
        data = await self._core.request(Req("GET", "/v1/compile/documents", query={"alias": alias}, options=options))
        return as_models(CompileDocument, data)

    async def get(self, id: str, *, options: Optional[RequestOptions] = None) -> CompileDocument:
        """The document in full, its content included."""
        return as_model(CompileDocument, await self._core.request(Req("GET", f"/v1/compile/documents/{seg(id)}", options=options)))

    async def status(self, id: str, *, options: Optional[RequestOptions] = None) -> CompileStatus:
        """Its compile status alone: the cheap read for polling."""
        data = await self._core.request(
            Req("GET", f"/v1/compile/documents/{seg(id)}", query={"status_only": True}, options=options)
        )
        return as_model(CompileStatus, data)

    async def statuses(self, *, alias: Optional[str] = None, options: Optional[RequestOptions] = None) -> List[CompileStatus]:
        """Every document's compile status (one face's, with alias)."""
        data = await self._core.request(Req("GET", "/v1/compile/documents/status", query={"alias": alias}, options=options))
        return as_models(CompileStatus, data)

    async def edit(
        self, id: str, body: Union[CompileDocumentEditParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> CompileDocument:
        data = await self._core.request(Req("PATCH", f"/v1/compile/documents/{seg(id)}", body=dump(body), options=options))
        return as_model(CompileDocument, data)

    async def delete(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        return _obj(await self._core.request(Req("DELETE", f"/v1/compile/documents/{seg(id)}", options=options)))

    async def make(
        self,
        id: str,
        *,
        rush: Optional[bool] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> CompileDocumentMakeResult:
        """Compile it, at the scheduled time, or now with ``rush`` at the rush rate. Billed."""
        data = await self._core.request(
            Req("POST", f"/v1/compile/documents/{seg(id)}/make", body=_make_body(rush, extra), options=options)
        )
        return as_model(CompileDocumentMakeResult, data)

    async def pause(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        """Ask a running compile to pause. It stops shortly after; make resumes it."""
        return _obj(await self._core.request(Req("POST", f"/v1/compile/documents/{seg(id)}/pause", options=options)))

    async def reset(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        """Undo what compiling it added, so it can be compiled again from the start."""
        return _obj(await self._core.request(Req("POST", f"/v1/compile/documents/{seg(id)}/reset", options=options)))

    async def wait_until_done(
        self,
        id: str,
        *,
        on_progress: Optional[OnProgress] = None,
        interval: float = 3.0,
        max_interval: float = 15.0,
        timeout: float = 600.0,
        starts_at: Optional[str] = None,
    ) -> CompileStatus:
        """Wait until it is compiled, reading its status with a growing wait (seconds).
        ``timeout`` counts from the start; a wait for a scheduled start is added."""

        async def read() -> CompileStatus:
            return await self.status(id)

        return await _wait_for(self._core, read, on_progress, interval, max_interval, timeout, starts_at)


class AsyncThreads:
    """Threads: a conversation with the face's person, compiled into the face."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def create(
        self, body: Union[CompileThreadCreateParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> CompileThread:
        return as_model(CompileThread, await self._core.request(Req("POST", "/v1/compile/threads", body=dump(body), options=options)))

    async def list(
        self,
        *,
        alias: Optional[str] = None,
        include_uploads: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> List[CompileThreadListItem]:
        query = {"alias": alias, "include_uploads": include_uploads}
        return as_models(CompileThreadListItem, await self._core.request(Req("GET", "/v1/compile/threads", query=query, options=options)))

    async def get(self, id: str, *, options: Optional[RequestOptions] = None) -> CompileThreadFull:
        return as_model(CompileThreadFull, await self._core.request(Req("GET", f"/v1/compile/threads/{seg(id)}", options=options)))

    async def status(self, id: str, *, options: Optional[RequestOptions] = None) -> CompileStatus:
        data = await self._core.request(
            Req("GET", f"/v1/compile/threads/{seg(id)}", query={"status_only": True}, options=options)
        )
        return as_model(CompileStatus, data)

    async def statuses(
        self,
        *,
        alias: Optional[str] = None,
        include_uploads: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> List[CompileStatus]:
        query = {"alias": alias, "include_uploads": include_uploads}
        return as_models(CompileStatus, await self._core.request(Req("GET", "/v1/compile/threads/status", query=query, options=options)))

    async def edit(
        self, id: str, body: Union[CompileThreadEditParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> CompileThreadListItem:
        data = await self._core.request(Req("PATCH", f"/v1/compile/threads/{seg(id)}", body=dump(body), options=options))
        return as_model(CompileThreadListItem, data)

    async def delete(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        return _obj(await self._core.request(Req("DELETE", f"/v1/compile/threads/{seg(id)}", options=options)))

    async def message(
        self,
        id: str,
        message: str,
        *,
        interviewer_billing_source: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> CompileThread:
        """Send the next message of an interview. Billed."""
        body: dict[str, Any] = {"message": message}
        if interviewer_billing_source is not None:
            body["interviewer_billing_source"] = interviewer_billing_source
        data = await self._core.request(Req("POST", f"/v1/compile/threads/{seg(id)}/messages", body=body, options=options))
        return as_model(CompileThread, data)

    async def set_messages(
        self,
        id: str,
        messages: Sequence[Union[CompileThreadMessage, Mapping[str, Any]]],
        *,
        options: Optional[RequestOptions] = None,
    ) -> CompileThreadFull:
        """Replace the thread's messages."""
        data = await self._core.request(
            Req("PATCH", f"/v1/compile/threads/{seg(id)}/messages", body={"messages": dump(list(messages))}, options=options)
        )
        return as_model(CompileThreadFull, data)

    async def make(
        self,
        id: str,
        *,
        rush: Optional[bool] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> CompileThreadMakeResult:
        data = await self._core.request(
            Req("POST", f"/v1/compile/threads/{seg(id)}/make", body=_make_body(rush, extra), options=options)
        )
        return as_model(CompileThreadMakeResult, data)

    async def pause(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        return _obj(await self._core.request(Req("POST", f"/v1/compile/threads/{seg(id)}/pause", options=options)))

    async def reset(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        return _obj(await self._core.request(Req("POST", f"/v1/compile/threads/{seg(id)}/reset", options=options)))

    async def wait_until_done(
        self,
        id: str,
        *,
        on_progress: Optional[OnProgress] = None,
        interval: float = 3.0,
        max_interval: float = 15.0,
        timeout: float = 600.0,
        starts_at: Optional[str] = None,
    ) -> CompileStatus:
        async def read() -> CompileStatus:
            return await self.status(id)

        return await _wait_for(self._core, read, on_progress, interval, max_interval, timeout, starts_at)


class AsyncCompile:
    def __init__(self, core: AsyncCore) -> None:
        self.documents = AsyncDocuments(core)
        self.threads = AsyncThreads(core)
