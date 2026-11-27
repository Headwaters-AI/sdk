from __future__ import annotations

from typing import Any, Callable, Mapping, Optional, Sequence, Union, cast, overload

from .._errors import HeadwatersError
from .._model import as_face
from .._shared import Req, RequestOptions, as_model, drop_none
from .._texts import named, strip_options
from ..types import (
    GoalParams,
    PremiseEdit,
    PremiseInput,
    ProofFormat,
    RefineResult,
    RefineTree,
    StateDeleted,
    StateItem,
    StateItemsPage,
    StateObject,
    StateProof,
    StateReply,
)
from ._core import AsyncCore, AsyncPager
from .refine import AsyncLoop, refine, refine_tree
from .refine import rank as _rank

OnStep = Callable[[str], None]


def _obj(x: Any) -> dict[str, Any]:
    return x if isinstance(x, dict) else {}


class AsyncPremises:
    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    @overload
    async def add(self, state_id: str, premise: PremiseInput, *, options: Optional[RequestOptions] = None) -> StateReply: ...

    @overload
    async def add(
        self, state_id: str, premise: Sequence[PremiseInput], *, options: Optional[RequestOptions] = None
    ) -> list[StateReply]: ...

    async def add(
        self,
        state_id: str,
        premise: Union[PremiseInput, Sequence[PremiseInput]],
        *,
        options: Optional[RequestOptions] = None,
    ) -> Union[StateReply, list[StateReply]]:
        """Add a premise, or several in order (one request each, as ``hwai state:add --jsonl``
        sends them). Refused with a 409 when the key exists. Free."""
        path = self._core.state_path(state_id, "/premises")
        if isinstance(premise, Mapping):
            return as_model(StateReply, await self._core.request(Req("POST", path, body=drop_none(premise), options=options)))
        out = []
        for p in premise:
            out.append(as_model(StateReply, await self._core.request(Req("POST", path, body=drop_none(p), options=options))))
        return out

    async def edit(self, state_id: str, edit: PremiseEdit, *, options: Optional[RequestOptions] = None) -> StateReply:
        """Change one premise: a new value, a status, a test's run, a note. Refused with a 404
        when it does not exist."""
        data = await self._core.request(Req("PATCH", self._core.state_path(state_id, "/premises"), body=drop_none(edit), options=options))
        return as_model(StateReply, data)

    async def delete(
        self, state_id: str, key: str, *, as_: Optional[str] = None, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Remove a premise and its edges (its history keeps them). Nothing cascades.
        ``as_`` is sent as ``as``: who writes."""
        data = await self._core.request(
            Req("DELETE", self._core.state_path(state_id, "/premises"), query={"key": key, "as": as_}, options=options)
        )
        return as_model(StateReply, data)

    async def get(
        self,
        state_id: str,
        key: str,
        *,
        depth: Optional[int] = None,
        up: Optional[bool] = None,
        query: Optional[str] = None,
        all: Optional[bool] = None,
        format: Optional[ProofFormat] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateProof:
        """One premise, its branch and its messages."""
        q = {"key": key, "depth": depth, "up": up, "query": query, "all": all, "format": format}
        return as_model(StateProof, await self._core.request(Req("GET", self._core.state_path(state_id, "/premise"), query=q, options=options)))


class AsyncStates:
    """States: the proof in progress an agent builds, kept on the server."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core
        self.premises = AsyncPremises(core)

    async def create(
        self,
        *,
        goal: Union[str, GoalParams, None] = None,
        model: Optional[str] = None,
        causes_visible: Optional[bool] = None,
        items: Optional[Sequence[Any]] = None,
        premises: Union[Sequence[Mapping[str, Any]], Mapping[str, Any], None] = None,
        version: Union[str, int, None] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateObject:
        """Open a state. With ``goal``, its goal premise is added once it is made, and the
        reply to that write is on ``goal`` in the result. A string goal is its value, under
        the key "goal"; a dict names the key. ``model`` is a face the state is for (``@face``);
        without it the state takes any face."""
        body = drop_none(
            {"model": model, "causes_visible": causes_visible, "items": items, "premises": premises, "version": version, **(extra or {})}
        )
        data = await self._core.request(Req("POST", "/v1/states", body=body, options=options))
        if not isinstance(data, dict) or not isinstance(data.get("id"), str):
            raise HeadwatersError(502, "The server returned no state id.", body=data)
        state = as_model(StateObject, data)
        if goal is None:
            return state
        g: PremiseInput = {"key": "goal", "value": goal} if isinstance(goal, str) else cast(PremiseInput, dict(goal))
        reply = await self.premises.add(state.id, {**g, "role": "goal"}, options=options)
        state.goal = reply
        return state

    async def get(self, state_id: str, *, options: Optional[RequestOptions] = None) -> StateObject:
        """The state's record."""
        return as_model(StateObject, await self._core.request(Req("GET", self._core.state_path(state_id), options=options)))

    async def delete(self, state_id: str, *, options: Optional[RequestOptions] = None) -> StateDeleted:
        """Close the state: nothing more joins it. Its items go when it expires."""
        return as_model(StateDeleted, await self._core.request(Req("DELETE", self._core.state_path(state_id), options=options)))

    async def proof(
        self,
        state_id: str,
        *,
        format: Optional[ProofFormat] = None,
        query: Optional[str] = None,
        all: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateProof:
        """The whole proof: text by default, or json, problog or dot. ``query`` ranks premises by meaning."""
        q = {"format": format, "query": query, "all": all}
        return as_model(StateProof, await self._core.request(Req("GET", self._core.state_path(state_id, "/proof"), query=q, options=options)))

    async def synopsis(self, state_id: str, *, since: Optional[str] = None, options: Optional[RequestOptions] = None) -> dict[str, Any]:
        """What changed, in a few lines, since ``since`` (an item id) or from the start."""
        return _obj(
            await self._core.request(Req("GET", self._core.state_path(state_id, "/synopsis"), query={"since": since}, options=options))
        )

    def items(
        self,
        state_id: str,
        *,
        order: str = "asc",
        limit: int = 100,
        after: Optional[str] = None,
        format: Optional[str] = None,
        since: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> AsyncPager[StateItemsPage, StateItem]:
        """The state's items. ``page()`` is one page; iterate it for every item. Default
        order asc (oldest first), 100 a page."""
        query: dict[str, Any] = {"order": order, "limit": limit, "after": after, "format": format, "since": since}
        path = self._core.state_path(state_id, "/items")

        async def fetch(cursor: Optional[str]) -> StateItemsPage:
            qq = {**query, "after": cursor} if cursor else query
            return as_model(StateItemsPage, await self._core.request(Req("GET", path, query=qq, options=options)))

        return AsyncPager(
            fetch,
            lambda page: list(page.data or []),
            lambda page: page.last_id if page.has_more and page.last_id else None,
        )

    async def import_(
        self,
        state_id: str,
        *,
        items: Optional[Sequence[Any]] = None,
        premises: Union[Sequence[Mapping[str, Any]], Mapping[str, Any], None] = None,
        version: Union[str, int, None] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> dict[str, Any]:
        """Add the client's own messages and premise readings, at most 20 in one write.
        ``import`` in the TypeScript SDK."""
        body = drop_none({"items": items, "premises": premises, "version": version, **(extra or {})})
        return _obj(await self._core.request(Req("POST", self._core.state_path(state_id, "/items"), body=body, options=options)))

    async def compact(self, state_id: str, *, model: Optional[str] = None, options: Optional[RequestOptions] = None) -> dict[str, Any]:
        """Compact the state's conversation. A state open to any face names the face in ``model``."""
        return _obj(
            await self._core.request(Req("POST", self._core.state_path(state_id, "/compact"), body=drop_none({"model": model}), options=options))
        )

    async def note(
        self, state_id: str, *, key: str, text: str, as_: Optional[str] = None, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """A note: a message linked to the premise ``key``."""
        body = drop_none({"key": key, "text": text, "as": as_})
        return as_model(StateReply, await self._core.request(Req("POST", self._core.state_path(state_id, "/note"), body=body, options=options)))

    async def claim(
        self,
        state_id: str,
        *,
        key: str,
        agent: str,
        ttl_seconds: Optional[int] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateReply:
        """``agent`` claims the branch of ``key`` for ``ttl_seconds`` (default 30 minutes).
        Claiming again renews it."""
        body = drop_none({"key": key, "agent": agent, "ttl_seconds": ttl_seconds})
        return as_model(StateReply, await self._core.request(Req("POST", self._core.state_path(state_id, "/claim"), body=body, options=options)))

    async def release(
        self, state_id: str, *, key: str, agent: Optional[str] = None, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Release the claims on ``key`` (only ``agent``'s, when given)."""
        body = drop_none({"key": key, "agent": agent})
        return as_model(StateReply, await self._core.request(Req("POST", self._core.state_path(state_id, "/release"), body=body, options=options)))

    async def release_session(
        self, state_id: str, session: Optional[str] = None, *, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Release every claim taken in ``session`` (default: the client's session)."""
        s = session or self._core.session
        body = {"session": s} if s else {}
        return as_model(
            StateReply, await self._core.request(Req("POST", self._core.state_path(state_id, "/release-session"), body=body, options=options))
        )

    async def refine(
        self,
        state_id: str,
        key: str,
        *,
        face: str,
        as_: Optional[str] = None,
        recursive: bool = False,
        depth: Optional[int] = 3,
        on_step: Optional[OnStep] = None,
        decision_model: Optional[str] = None,
        condition_model: Optional[str] = None,
    ) -> RefineResult:
        """Refine a premise with a face, as ``hwai state:refine`` does: a decision judges what
        it needs (AND conditions, OR meanings, one test, or the human), and the loop writes one
        tier of children (``recursive`` goes on down, ``depth`` levels; None for no limit).
        Billed per call; a refusal part way leaves what was written in the state, and is raised."""
        steps: list[str] = []

        def log(line: str) -> None:
            steps.append(line)
            if on_step is not None:
                on_step(line)

        L = AsyncLoop(self._core, state_id, as_face(face), as_, log, decision_model, condition_model)
        if recursive:
            refined, awaits, beyond = await refine_tree(L, key, depth, log)
            return RefineResult(
                result=[], steps=steps, calls=L.calls, usage=dict(L.usage), tree=RefineTree(refined=refined, awaits=awaits, beyond=beyond)
            )
        result = await refine(L, key)
        return RefineResult(result=result, steps=steps, calls=L.calls, usage=dict(L.usage))

    async def choices(
        self,
        state_id: str,
        key: str,
        *,
        face: str,
        question: Optional[str] = None,
        max: Optional[int] = None,
        rank: bool = False,
        as_: Optional[str] = None,
        on_step: Optional[OnStep] = None,
    ) -> RefineResult:
        """A face proposes candidates for an OR premise, written under it, as
        ``hwai state:choices`` does. With ``rank``, a decision then weighs them. Billed per call."""
        steps: list[str] = []

        def log(line: str) -> None:
            steps.append(line)
            if on_step is not None:
                on_step(line)

        L = AsyncLoop(self._core, state_id, as_face(face), as_, log)
        n = (await L.premises()).get(key)
        if not n:
            raise HeadwatersError(404, f'no premise "{key}" in this state')
        if n.get("role") == "test":
            raise HeadwatersError(422, f'"{key}" is a test: a test has no alternatives; it is settled by its status')
        if n.get("role") is None and n.get("origin") == "human":
            raise HeadwatersError(422, f'"{key}" is the human\'s word, an axiom: it has no alternatives')
        if n.get("op") == "and":
            raise HeadwatersError(422, f'"{key}" is an AND premise: a premise has one operator, so it takes no OR child')
        out: list[str] = []
        q = question
        if not q:
            q = await L.own_question(key)
            out.append(f"The face asked: {q}")
        proposed = strip_options(await L.propose(key, named(q), max))
        new, matched = await L.write(key, "or", proposed)
        if new or matched:
            await L.edit(key, {"refinement": "complete", "refined_by": "choices"})
        line = f'Wrote {len(new)} candidate(s) under "{key}"' + (": " + ", ".join(f'"{k}"' for k in new) if new else "") + "."
        if matched:
            line += f" {len(matched)} matched one already there: " + ", ".join(f'"{k}"' for k in matched) + "."
        out.append(line)
        if rank:
            out.extend(await _rank(L, key))
        return RefineResult(result=out, steps=steps, calls=L.calls, usage=dict(L.usage))

    async def rank(self, state_id: str, key: str, *, face: str, as_: Optional[str] = None) -> RefineResult:
        """Rank an OR premise's candidates: a decision writes each one's p, which says which
        to try first, as ``hwai state:decide`` does. It never prunes. Billed."""
        L = AsyncLoop(self._core, state_id, as_face(face), as_)
        result = await _rank(L, key)
        return RefineResult(result=result, steps=[], calls=L.calls, usage=dict(L.usage))

