from __future__ import annotations

from typing import Any, Awaitable, Callable, Mapping, Optional, Sequence, Union, cast

from .._errors import HeadwatersError
from .._model import as_face
from .._shared import Req, RequestOptions, as_model, drop_none, seg
from .._texts import DEFAULT_MAX_CALLS, named, strip_options
from ..types import (
    GoalParams,
    HistoryItem,
    ItemInput,
    ItemsFormat,
    PremiseEdit,
    RefineResult,
    RefineTree,
    StateDeleted,
    StateHistoryPage,
    StateItems,
    StateListPage,
    StateObject,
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


class AsyncItems:
    """The items of a state: its trees of premises, and the messages, decisions and choices
    written to it."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core

    async def add(
        self,
        state_id: str,
        item: Union[ItemInput, Sequence[ItemInput]],
        *,
        options: Optional[RequestOptions] = None,
    ) -> StateReply:
        """Add one item, or a list in one write (at most 20, in order, all or none: a later one
        may name an earlier one). An item is a ``premise`` (a key that exists is a 409), a
        ``message``, a ``decision`` or a ``choices`` record; with no ``type``, one with
        ``content`` and no ``key`` is a message, anything else a premise. Free."""
        path = self._core.state_path(state_id, "/items")
        body: Any = drop_none(item) if isinstance(item, Mapping) else {"items": [drop_none(i) for i in item]}
        return as_model(StateReply, await self._core.request(Req("POST", path, body=body, options=options)))

    async def edit(
        self, state_id: str, key: str, edit: PremiseEdit, *, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Change one premise: a new value, a status, a test's run, its parent and the edge's
        weight (``p``, ``decision``, ``why``), its role, origin or ``touches``. A field set to
        ``None`` is sent as null, which clears it. Only premises are edited; a 404 when there is
        none with the key. A note is a message item: ``add(id, {"type": "message", "role":
        "assistant", "content": ..., "about": key})``."""
        path = self._core.state_path(state_id, f"/items/{seg(key)}")
        return as_model(StateReply, await self._core.request(Req("PATCH", path, body=dict(edit), options=options)))

    async def delete(
        self, state_id: str, key: str, *, as_: Optional[str] = None, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Remove a premise and its edges (the history keeps them). Nothing cascades.
        ``as_`` is sent as ``as``: who writes."""
        path = self._core.state_path(state_id, f"/items/{seg(key)}")
        return as_model(StateReply, await self._core.request(Req("DELETE", path, query={"as": as_}, options=options)))

    async def get(
        self,
        state_id: str,
        *,
        format: Optional[ItemsFormat] = None,
        key: Optional[str] = None,
        depth: Optional[int] = None,
        up: Optional[bool] = None,
        query: Optional[str] = None,
        all: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateItems:
        """Read the trees: as text by default (the outline, then what would prove it), or json
        (``data``: every item with its fields), problog or dot. ``key`` reads one branch
        (``depth`` levels), or with ``up`` the path from its root down to it; ``query`` ranks
        premises by meaning; ``all`` includes pruned ones. Format context is the state as a model
        reads it: what to send it as the input state."""
        q = {"format": format, "key": key, "depth": depth, "up": up, "query": query, "all": all}
        return as_model(StateItems, await self._core.request(Req("GET", self._core.state_path(state_id, "/items"), query=q, options=options)))

    async def text(
        self,
        state_id: str,
        *,
        key: Optional[str] = None,
        depth: Optional[int] = None,
        up: Optional[bool] = None,
        query: Optional[str] = None,
        all: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> str:
        """The state as text, the outline a person reads (``get`` with format text): whole, or
        one branch."""
        got = await self.get(state_id, format="text", key=key, depth=depth, up=up, query=query, all=all, options=options)
        return got.text or ""

    async def context(
        self,
        state_id: str,
        *,
        key: Optional[str] = None,
        depth: Optional[int] = None,
        up: Optional[bool] = None,
        query: Optional[str] = None,
        all: Optional[bool] = None,
        options: Optional[RequestOptions] = None,
    ) -> str:
        """The state as a model reads it (``get`` with format context): each premise with its
        role, status and what it says, then the messages about them. What to send a model as
        the input state: whole, or one branch."""
        got = await self.get(state_id, format="context", key=key, depth=depth, up=up, query=query, all=all, options=options)
        return got.text or ""


class AsyncStates:
    """States: the proof in progress an agent builds, kept on the server."""

    def __init__(self, core: AsyncCore) -> None:
        self._core = core
        self.items = AsyncItems(core)

    async def create(
        self,
        *,
        goal: Union[str, GoalParams, None] = None,
        name: Optional[str] = None,
        description: Optional[str] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateObject:
        """Open a state: a ``name`` (up to 128 characters) and ``description`` (up to 1024) to
        find it by with ``list(q=...)``. Its items are written with ``items.add``. With
        ``goal``, a goal premise is added once it is made, and the reply to that write is on
        ``goal`` in the result. A string goal is its value, under the key "goal"; a dict names
        the key."""
        body = drop_none({"name": name, "description": description, **(extra or {})})
        data = await self._core.request(Req("POST", "/v1/states", body=body, options=options))
        if not isinstance(data, dict) or not isinstance(data.get("id"), str):
            raise HeadwatersError(502, "The server returned no state id.", body=data)
        state = as_model(StateObject, data)
        if goal is None:
            return state
        g: dict[str, Any] = {"key": "goal", "value": goal} if isinstance(goal, str) else dict(cast(Mapping[str, Any], goal))
        item = cast(ItemInput, {"type": "premise", **g, "value": g.get("value", g["key"]), "role": "goal"})
        reply = await self.items.add(state.id, item, options=options)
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

    async def fork(
        self,
        state_id: str,
        *,
        at: Optional[str] = None,
        name: Optional[str] = None,
        description: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> StateObject:
        """A copy of the state, up to and including the history item ``at`` (default
        everything), with its own name and description (default the original's)."""
        body = drop_none({"at": at, "name": name, "description": description})
        return as_model(StateObject, await self._core.request(Req("POST", self._core.state_path(state_id, "/fork"), body=body, options=options)))

    async def synopsis(self, state_id: str, *, since: Optional[str] = None, options: Optional[RequestOptions] = None) -> dict[str, Any]:
        """What changed, in a few lines, since ``since`` (an item id) or from the start."""
        return _obj(
            await self._core.request(Req("GET", self._core.state_path(state_id, "/synopsis"), query={"since": since}, options=options))
        )

    def history(
        self,
        state_id: str,
        *,
        order: str = "asc",
        limit: int = 100,
        after: Optional[str] = None,
        options: Optional[RequestOptions] = None,
    ) -> AsyncPager[StateHistoryPage, HistoryItem]:
        """Every write to the state, in order: read only. ``page()`` is one page; iterate it
        for every item. Default order asc (oldest first), 100 a page."""
        query: dict[str, Any] = {"order": order, "limit": limit, "after": after}
        path = self._core.state_path(state_id, "/history")

        async def fetch(cursor: Optional[str]) -> StateHistoryPage:
            qq = {**query, "after": cursor} if cursor else query
            return as_model(StateHistoryPage, await self._core.request(Req("GET", path, query=qq, options=options)))

        return AsyncPager(
            fetch,
            lambda page: list(page.data or []),
            lambda page: page.last_id if page.has_more and page.last_id else None,
        )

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

    async def release_all(
        self, state_id: str, *, agent: Optional[str] = None, options: Optional[RequestOptions] = None
    ) -> StateReply:
        """Release every claim ``agent`` holds in the state (default: the client's ``agent``).
        POST .../release-all."""
        a = agent or self._core.agent
        body = {"agent": a} if a else {}
        return as_model(
            StateReply, await self._core.request(Req("POST", self._core.state_path(state_id, "/release-all"), body=body, options=options))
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
        tier of children (``recursive`` goes on down, ``depth`` levels; None for no limit). The
        face and the decisions read no state: each call is sent the state's text, and each
        decision is written back as a decision item with what it depends on.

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
        """Rank an OR premise's candidates: a decision over its path and branch, written back as
        a decision item, then each candidate's p on its edge, naming that item. The p says which
        to try first; it never prunes. Billed, bounded and reported as ``refine`` is."""
        L = AsyncLoop(self._core, state_id, as_face(face), as_, max_calls=max_calls, max_tokens=max_tokens, options=options)

        async def go() -> list[str]:
            return await _rank(L, key)

        return await _spending(L, [], go)

