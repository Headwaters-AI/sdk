from __future__ import annotations

from typing import Any, Awaitable, Callable, Mapping, Optional, Sequence, Union, cast, overload

from .._errors import HeadwatersError
from .._model import as_face
from .._shared import Req, RequestOptions, as_model, drop_none
from .._texts import DEFAULT_MAX_CALLS, named, strip_options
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
    StateListPage,
    StateObject,
    StateProof,
    StateReply,
)
from ._core import AsyncCore, AsyncPager
from .refine import AsyncLoop, refine, refine_tree
from .refine import rank as _rank

OnStep = Callable[[str], None]
#: What a loop reports, in lines.
Lines = list[str]


async def _spending(
    L: AsyncLoop,
    steps: list[str],
    go: Callable[[], Awaitable[Lines]],
    tree: Optional[tuple[list[str], list[str], list[str]]] = None,
) -> RefineResult:
    """Run a loop; a refusal part way is raised with what was done and spent until then."""

    def spent(result: list[str]) -> RefineResult:
        t = RefineTree(refined=list(tree[0]), awaits=list(tree[1]), beyond=list(tree[2])) if tree is not None else None
        return RefineResult(result=result, steps=list(steps), calls=L.calls, usage=dict(L.usage), tree=t)

    try:
        result = await go()
    except HeadwatersError as err:
        err.spent = spent([])
        raise
    return spent(result)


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
        name: Optional[str] = None,
        description: Optional[str] = None,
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
        the key "goal"; a dict names the key. ``name`` (up to 128 characters) and ``description``
        (up to 1024) let you find the state again with ``list(q=...)``. ``model`` is a face the state is for (``@face``);
        without it the state takes any face."""
        body = drop_none(
            {"name": name, "description": description, "model": model, "causes_visible": causes_visible, "items": items, "premises": premises, "version": version, **(extra or {})}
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

    async def update(
        self,
        state_id: str,
        *,
        name: Optional[str] = None,
        description: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateObject:
        """Set, change or clear the state's name and description. Only what is given changes
        (``None`` is not sent); an empty string ``""`` clears one. Free."""
        body = drop_none({"name": name, "description": description})
        return as_model(StateObject, await self._core.request(Req("PATCH", self._core.state_path(state_id), body=body, options=options)))

    def list(
        self,
        *,
        q: Optional[str] = None,
        limit: Optional[int] = None,
        after: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> AsyncPager[StateListPage, StateObject]:
        """Your open states, newest first. ``page()`` is one page; iterate it for every state.
        With ``q``, only states with every word (any case) in the name or description, names
        first; up to 200 characters and 10 words. ``limit`` is 1 to 100 a page. A key limited
        to some faces is refused."""
        query: dict[str, Any] = {"q": q, "limit": limit, "after": after}

        async def fetch(cursor: Optional[str]) -> StateListPage:
            qq = {**query, "after": cursor} if cursor else query
            return as_model(StateListPage, await self._core.request(Req("GET", "/v1/states", query=qq, options=options)))

        return AsyncPager(
            fetch,
            lambda page: list(page.data or []),
            lambda page: page.last_id if page.has_more and page.last_id else None,
        )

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
        max_calls: Optional[int] = DEFAULT_MAX_CALLS,
        max_tokens: Optional[int] = None,
        options: Optional[RequestOptions] = None,
    ) -> RefineResult:
        """Refine a premise with a face, as ``hwai state:refine`` does: a decision judges what
        it needs (AND conditions, OR meanings, one test, or the human), and the loop writes one
        tier of children (``recursive`` goes on down, ``depth`` levels; None for no limit).

        Billed per call, and bounded: no model call is sent past ``max_calls`` (default 200;
        None for no limit), or once ``max_tokens`` (input and output together; default none)
        is reached. That stop is a HeadwatersError with code ``budget_exceeded``. A refusal part
        way leaves what was written in the state, and is raised with ``spent``, a RefineResult
        of what was done and spent until then. ``options`` go on every request the loop sends."""
        steps: list[str] = []

        def log(line: str) -> None:
            steps.append(line)
            if on_step is not None:
                on_step(line)

        L = AsyncLoop(self._core, state_id, as_face(face), as_, log, decision_model, condition_model, max_calls, max_tokens, options)
        if recursive:
            tree: tuple[list[str], list[str], list[str]] = ([], [], [])

            async def walk() -> list[str]:
                await refine_tree(L, key, depth, log, tree)
                return []

            return await _spending(L, steps, walk, tree)

        async def one() -> list[str]:
            return await refine(L, key)

        return await _spending(L, steps, one)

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
        max_calls: Optional[int] = DEFAULT_MAX_CALLS,
        max_tokens: Optional[int] = None,
        options: Optional[RequestOptions] = None,
    ) -> RefineResult:
        """A face proposes candidates for an OR premise, written under it, as
        ``hwai state:choices`` does. With ``rank``, a decision then weighs them. Billed per call,
        bounded and reported as ``refine`` is."""
        steps: list[str] = []

        def log(line: str) -> None:
            steps.append(line)
            if on_step is not None:
                on_step(line)

        L = AsyncLoop(self._core, state_id, as_face(face), as_, log, None, None, max_calls, max_tokens, options)

        async def go() -> list[str]:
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
            return out

        return await _spending(L, steps, go)

    async def rank(
        self,
        state_id: str,
        key: str,
        *,
        face: str,
        as_: Optional[str] = None,
        max_calls: Optional[int] = DEFAULT_MAX_CALLS,
        max_tokens: Optional[int] = None,
        options: Optional[RequestOptions] = None,
    ) -> RefineResult:
        """Rank an OR premise's candidates: a decision writes each one's p, which says which
        to try first, as ``hwai state:decide`` does. It never prunes. Billed, bounded and
        reported as ``refine`` is."""
        L = AsyncLoop(self._core, state_id, as_face(face), as_, max_calls=max_calls, max_tokens=max_tokens, options=options)

        async def go() -> list[str]:
            return await _rank(L, key)

        return await _spending(L, [], go)

