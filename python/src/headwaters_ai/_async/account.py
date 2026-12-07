from __future__ import annotations

from typing import Any, List, Mapping, Optional, Union

from .._shared import Req, RequestOptions, as_model, as_models, dump, seg
from ..types import (
    AccountState,
    ApiKey,
    ApiKeyCreated,
    ApiKeyCreateParams,
    ApiKeyEditParams,
    Balance,
    JSONObject,
    Me,
    ModelList,
    Usage,
)
from ._core import AsyncCore


def _obj(x: Any) -> JSONObject:
    return x if isinstance(x, dict) else {}


class AsyncModels:
    """The models you can name, with their prices."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def list(self, *, kind: Optional[str] = None, options: Optional[RequestOptions] = None) -> ModelList:
        """``kind`` narrows it: upstream, decision, chat or compile."""
        return as_model(ModelList, await self._core.request(Req("GET", "/v1/models", query={"kind": kind}, options=options)))


class AsyncAccount:
    """Your account, read only. Billing changes belong in the dashboard and the CLI."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def me(self, *, options: Optional[RequestOptions] = None) -> Me:
        """Who you are."""
        return as_model(Me, await self._core.request(Req("GET", "/auth/me", options=options)))

    async def state(self, *, options: Optional[RequestOptions] = None) -> AccountState:
        """Your plan, allowances and what is set up."""
        return as_model(AccountState, await self._core.request(Req("GET", "/v1/account/state", options=options)))

    async def balance(self, *, options: Optional[RequestOptions] = None) -> Balance:
        """Your credit balance."""
        return as_model(Balance, await self._core.request(Req("GET", "/v1/billing/balance", options=options)))

    async def usage(
        self,
        *,
        group_by: Optional[str] = None,
        api_key_id: Optional[str] = None,
        face: Optional[str] = None,
        face_id: Optional[str] = None,
        llm_model: Optional[str] = None,
        from_date: Optional[str] = None,
        to_date: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> Usage:
        """What you spent, grouped and filtered. ``group_by`` is api_key_id, face_id (the
        default), face, llm_model or date; ``face`` is the face's alias as recorded when the
        request was made."""
        query = {
            "group_by": group_by,
            "api_key_id": api_key_id,
            "face": face,
            "face_id": face_id,
            "llm_model": llm_model,
            "from_date": from_date,
            "to_date": to_date,
        }
        return as_model(Usage, await self._core.request(Req("GET", "/v1/billing/usage", query=query, options=options)))


class AsyncKeys:
    """API keys. Every method needs a login token (JWT), not an API key."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def list(self, *, options: Optional[RequestOptions] = None) -> List[ApiKey]:
        """Login token only."""
        return as_models(ApiKey, await self._core.request(Req("GET", "/v1/auth/api-keys", options=options)))

    async def create(
        self, body: Union[ApiKeyCreateParams, Mapping[str, Any], None] = None, *, options: Optional[RequestOptions] = None
    ) -> ApiKeyCreated:
        """Login token only. The key's secret is in the answer once, and never again."""
        data = await self._core.request(Req("POST", "/v1/auth/api-keys", body=dump(body) if body is not None else {}, options=options))
        return as_model(ApiKeyCreated, data)

    async def edit(
        self, id: str, body: Union[ApiKeyEditParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> JSONObject:
        """Login token only."""
        return _obj(await self._core.request(Req("PATCH", f"/v1/auth/api-keys/{seg(id)}", body=dump(body), options=options)))

    async def revoke(self, id: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        """Login token only."""
        return _obj(await self._core.request(Req("DELETE", f"/v1/auth/api-keys/{seg(id)}", options=options)))
