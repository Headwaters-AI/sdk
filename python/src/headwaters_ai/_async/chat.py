"""The chat endpoints. Each takes and returns its own format, and every field of
the body is sent as it is, the Headwaters-only ones included (``profile_placement``,
``register``, ...)."""

from __future__ import annotations

from typing import Any, Literal, Optional, Sequence, Union, overload

from .._causal import check_causal_state
from .._shared import Req, RequestOptions, as_model, dump
from ..types import ChatCompletion, ChatCompletionChunk, ChatMessageParam, JSONObject, MessagesMessageParam
from ._core import AsyncCore, AsyncStream


def _causal(body: dict[str, Any]) -> None:
    """A ``causal_state`` the server would refuse (no part named, too many keys) is refused
    here, before any request. With one, the model reads those parts of the state and what the
    call produces is written into its log: send only the new messages."""
    if "causal_state" in body:
        body["causal_state"] = check_causal_state(body["causal_state"])


def _obj(x: Any) -> JSONObject:
    return x if isinstance(x, dict) else {}


class AsyncCompletions:
    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[ChatMessageParam],
        stream: Literal[True],
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> AsyncStream[ChatCompletionChunk]: ...

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[ChatMessageParam],
        stream: Literal[False] = False,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> ChatCompletion: ...

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[ChatMessageParam],
        stream: bool,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> Union[ChatCompletion, AsyncStream[ChatCompletionChunk]]: ...

    async def create(
        self,
        *,
        model: str,
        messages: Sequence[ChatMessageParam],
        stream: bool = False,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> Union[ChatCompletion, AsyncStream[ChatCompletionChunk]]:
        """POST /v1/chat/completions, in the Chat Completions format. ``model`` names a
        face's model (``@owner~face:maestro-1/<model>``). With ``stream=True``, an
        iterator of chunks."""
        body = {"model": model, "messages": dump(list(messages)), **dump(fields)}
        _causal(body)
        if stream:
            body["stream"] = True
            return await self._core.stream(
                Req("POST", "/v1/chat/completions", body=body, options=options),
                lambda d: as_model(ChatCompletionChunk, d),
            )
        data = await self._core.request(Req("POST", "/v1/chat/completions", body=body, check_held=True, options=options))
        return as_model(ChatCompletion, data)


class AsyncChat:
    def __init__(self, core: AsyncCore) -> None:
        self.completions = AsyncCompletions(core)


class AsyncResponses:
    """POST /v1/responses, in the Responses format."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    @overload
    async def create(
        self, *, model: str, input: Any, stream: Literal[True], options: Optional[RequestOptions] = None, **fields: Any
    ) -> AsyncStream[JSONObject]: ...

    @overload
    async def create(
        self,
        *,
        model: str,
        input: Any,
        stream: Literal[False] = False,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> JSONObject: ...

    @overload
    async def create(
        self, *, model: str, input: Any, stream: bool, options: Optional[RequestOptions] = None, **fields: Any
    ) -> Union[JSONObject, AsyncStream[JSONObject]]: ...

    async def create(
        self, *, model: str, input: Any, stream: bool = False, options: Optional[RequestOptions] = None, **fields: Any
    ) -> Union[JSONObject, AsyncStream[JSONObject]]:
        body = {"model": model, "input": dump(input), **dump(fields)}
        _causal(body)
        if stream:
            body["stream"] = True
            return await self._core.stream(Req("POST", "/v1/responses", body=body, options=options), _obj)
        return _obj(await self._core.request(Req("POST", "/v1/responses", body=body, check_held=True, options=options)))


class AsyncMessages:
    """POST /v1/messages, in the Messages format."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[MessagesMessageParam],
        max_tokens: int,
        stream: Literal[True],
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> AsyncStream[JSONObject]: ...

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[MessagesMessageParam],
        max_tokens: int,
        stream: Literal[False] = False,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> JSONObject: ...

    @overload
    async def create(
        self,
        *,
        model: str,
        messages: Sequence[MessagesMessageParam],
        max_tokens: int,
        stream: bool,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> Union[JSONObject, AsyncStream[JSONObject]]: ...

    async def create(
        self,
        *,
        model: str,
        messages: Sequence[MessagesMessageParam],
        max_tokens: int,
        stream: bool = False,
        options: Optional[RequestOptions] = None,
        **fields: Any,
    ) -> Union[JSONObject, AsyncStream[JSONObject]]:
        body = {"model": model, "max_tokens": max_tokens, "messages": dump(list(messages)), **dump(fields)}
        _causal(body)
        if stream:
            body["stream"] = True
            return await self._core.stream(Req("POST", "/v1/messages", body=body, options=options), _obj)
        return _obj(await self._core.request(Req("POST", "/v1/messages", body=body, check_held=True, options=options)))
