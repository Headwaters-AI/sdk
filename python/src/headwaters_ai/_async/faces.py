from __future__ import annotations

import os
from typing import IO, Any, Mapping, Optional, Sequence, Union

from .._shared import Req, RequestOptions, as_model, as_type, dump, seg
from ..types import (
    Face,
    FaceCreateParams,
    FaceEditParams,
    FaceImportParams,
    FaceList,
    FaceLockResult,
    FacePublishResult,
    FaceShareResult,
    JSONObject,
    ModelStatsEntry,
    UploadResult,
)
from ._core import AsyncCore, AsyncPager

def _obj(x: Any) -> JSONObject:
    return x if isinstance(x, dict) else {}


class AsyncFaces:
    """Faces: list, read, create, change and share them, and give them sources.

    ``delete``, ``share`` and ``publish`` need a login token (JWT), not an API key:
    pass the login token as ``api_key`` to call them."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    def list(
        self,
        *,
        for_: Optional[str] = None,
        q: Optional[str] = None,
        tag: Optional[Sequence[str]] = None,
        group_id: Optional[Sequence[str]] = None,
        include: Optional[Sequence[str]] = None,
        limit: Optional[int] = None,
        sort: Optional[str] = None,
        order: Optional[str] = None,
        since: Optional[str] = None,
        include_published: Optional[bool] = None,
        include_shared: Optional[bool] = None,
        from_users: Optional[Sequence[str]] = None,
        not_from_users: Optional[Sequence[str]] = None,
        owner: Optional[Sequence[str]] = None,
        following: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> AsyncPager[FaceList, Face]:
        """Your faces. ``page()`` is one page; iterate it for every face on every page.
        ``for_`` (sent as ``for``) ranks them by fit to a task."""
        query: dict[str, Any] = {
            "for": for_,
            "q": q,
            "tag": tag,
            "group_id": group_id,
            "include": include,
            "limit": limit,
            "sort": sort,
            "order": order,
            "since": since,
            "include_published": include_published,
            "include_shared": include_shared,
            "from_users": from_users,
            "not_from_users": not_from_users,
            "owner": owner,
            "following": following,
        }

        async def fetch(cursor: Optional[str]) -> FaceList:
            qq = {**query, "cursor": cursor} if cursor else query
            return as_model(FaceList, await self._core.request(Req("GET", "/v1/faces", query=qq, options=options)))

        return AsyncPager(
            fetch,
            lambda page: list(page.data or []),
            lambda page: page.next_cursor if page.has_more is True and isinstance(page.next_cursor, str) and page.next_cursor else None,
        )

    async def get(
        self,
        face: str,
        *,
        owner: Optional[str] = None,
        include: Optional[Sequence[str]] = None,
        options: Optional[RequestOptions] = None,
    ) -> Face:
        """One face, by alias or id. ``owner`` names the account that owns it, when it is not you."""
        data = await self._core.request(
            Req("GET", f"/v1/faces/{seg(face)}", query={"owner": owner, "include": include}, options=options)
        )
        return as_model(Face, data)

    async def create(self, body: Union[FaceCreateParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None) -> Face:
        """Make a face: a name and an alias, or a composite with ``formula``."""
        return as_model(Face, await self._core.request(Req("POST", "/v1/faces", body=dump(body), options=options)))

    async def edit(
        self, face: str, body: Union[FaceEditParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> Face:
        return as_model(Face, await self._core.request(Req("PATCH", f"/v1/faces/{seg(face)}", body=dump(body), options=options)))

    async def delete(self, face: str, *, options: Optional[RequestOptions] = None) -> JSONObject:
        """Delete a face. Login token only."""
        return _obj(await self._core.request(Req("DELETE", f"/v1/faces/{seg(face)}", options=options)))

    async def share(self, face: str, shared_with: Sequence[str], *, options: Optional[RequestOptions] = None) -> FaceShareResult:
        """Who the face is shared with: the whole list, replacing the one there. Login token only."""
        data = await self._core.request(
            Req("PATCH", f"/v1/faces/{seg(face)}/share", body={"shared_with": list(shared_with)}, options=options)
        )
        return as_model(FaceShareResult, data)

    async def publish(self, face: str, published: bool = True, *, options: Optional[RequestOptions] = None) -> FacePublishResult:
        """Publish the face to every account, or unpublish it with False. Login token only."""
        data = await self._core.request(
            Req("PATCH", f"/v1/faces/{seg(face)}/publish", body={"published": published}, options=options)
        )
        return as_model(FacePublishResult, data)

    async def lock(self, face: str, read_only: bool = True, *, options: Optional[RequestOptions] = None) -> FaceLockResult:
        """Lock the face against changes, or unlock it with False."""
        data = await self._core.request(
            Req("PATCH", f"/v1/faces/{seg(face)}/lock", body={"read_only": read_only}, options=options)
        )
        return as_model(FaceLockResult, data)

    async def neighbors(
        self,
        face: str,
        *,
        k: Optional[int] = None,
        scope: Optional[str] = None,
        owner: Optional[str] = None,
        include: Optional[Sequence[str]] = None,
        component: Optional[str] = None,
        direction: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> JSONObject:
        """The faces nearest to this one (or furthest, with direction)."""
        query = {"k": k, "scope": scope, "owner": owner, "include": include, "component": component, "direction": direction}
        return _obj(await self._core.request(Req("GET", f"/v1/faces/{seg(face)}/neighbors", query=query, options=options)))

    async def stats(self, *, options: Optional[RequestOptions] = None) -> dict[str, ModelStatsEntry]:
        """Each of your faces' counts and chat use."""
        data = await self._core.request(Req("GET", "/v1/faces/stats", options=options))
        out: dict[str, ModelStatsEntry] = as_type(dict[str, ModelStatsEntry], data or {})
        return out

    async def diff(self, faces: Sequence[str], *, options: Optional[RequestOptions] = None) -> JSONObject:
        """How two or more of your faces differ."""
        return _obj(await self._core.request(Req("GET", "/v1/faces/diff", query={"faces": ",".join(faces)}, options=options)))

    async def upload(
        self,
        face: str,
        file: Union[bytes, IO[bytes]],
        *,
        filename: Optional[str] = None,
        content_type: Optional[str] = None,
        type: Optional[str] = None,
        perspective: Optional[str] = None,
        face_speaker: Optional[str] = None,
        emails_per_thread: Optional[int] = None,
        per_thread: Optional[int] = None,
        strict: Optional[bool] = None,
        medium: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> UploadResult:
        """Upload a file as a source: a document, a thread, or a corpus of messages.
        ``file`` is bytes or a file opened in binary mode."""
        name = filename or os.path.basename(str(getattr(file, "name", "") or "")) or "upload"
        part: Any = (name, file, content_type) if content_type else (name, file)
        query = {
            "type": type,
            "perspective": perspective,
            "face_speaker": face_speaker,
            "emails_per_thread": emails_per_thread,
            "per_thread": per_thread,
            "strict": strict,
            "medium": medium,
        }
        data = await self._core.request(
            Req("POST", f"/v1/faces/{seg(face)}/upload", query=query, files={"file": part}, options=options)
        )
        out: UploadResult = as_type(UploadResult, data)
        return out

    async def import_(
        self, face: str, body: Union[FaceImportParams, Mapping[str, Any]], *, options: Optional[RequestOptions] = None
    ) -> UploadResult:
        """Import a source from a URL (a page, a video, a feed). ``import`` in the TypeScript SDK."""
        data = await self._core.request(Req("POST", f"/v1/faces/{seg(face)}/import", body=dump(body), options=options))
        out: UploadResult = as_type(UploadResult, data)
        return out
