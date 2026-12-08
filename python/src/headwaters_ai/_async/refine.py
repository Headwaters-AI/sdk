"""The state loops (refine, choices and rank), ported from the TypeScript SDK's
refine.ts, which lifted them from the CLI with its texts and order unchanged.
A fixed loop of billed calls to /v1/choices and /v1/decisions, which read no
state: the loop reads the state as a model reads it (GET /v1/states/{id}/items, format
context), sends it as the input state, and writes what comes back into the state as items (premises, messages and
the decisions it made, each with what it depends on). /v1/states itself calls no model.

The loop:
  what it needs: a decision judges whether the premise needs AND (conditions that must all
      hold), OR (its meanings), a single test, or the human;
  AND the face proposes the conditions (shown the premise, not its children); a proposal is
      kept only if it passes BOTH judges, necessity and the gate; then what was kept is
      written, less what matches a child already there by key or text; the gap check proposes what the listed conditions leave
      out, judged the same way, at most 3 rounds; each new sub-goal that only the human can
      settle awaits them, with a question for them;
  OR  the face proposes the meanings, written as candidates; a decision ranks them (p). With
      no clear winner the premise awaits the human, with a question for them;
  test one test that settles it, unless a test already under it says the same; its "Reads:"
      names become its inputs, each matched to a premise by meaning;
  recheck a goal whose value was rewritten (its refinement reset to incomplete): each AND
      sub-goal is checked against the new value, and one it no longer needs is cut (deleted
      when nothing else rests on it); then the gap check.
"""

from __future__ import annotations

import re
import warnings
from typing import Any, Callable, Mapping, Optional, Sequence

from .. import _texts as tx
from .._errors import HeadwatersError
from .._shared import UNSET, Req, RequestOptions, seg
from .._texts import Option, Premises
from ._core import AsyncCore

Log = Callable[[str], None]
MODEL_PATHS = ("/v1/choices", "/v1/decisions")


def _nolog(_line: str) -> None:
    return None


def _list(x: Any) -> list[Any]:
    return list(x) if isinstance(x, list) else []


class AsyncLoop:
    """Every call the loop makes, and what it wrote; ``log`` gets one line per step."""

    def __init__(
        self,
        core: AsyncCore,
        sid: str,
        face: str,
        as_: Optional[str] = None,
        log: Log = _nolog,
        decision_model: Optional[str] = None,
        condition_model: Optional[str] = None,
        max_calls: Optional[int] = tx.DEFAULT_MAX_CALLS,
        max_tokens: Optional[int] = None,
        options: Optional[RequestOptions] = None,
    ) -> None:
        for name, v in (("max_calls", max_calls), ("max_tokens", max_tokens)):
            if v is not None and (isinstance(v, bool) or not isinstance(v, int) or v < 0):
                raise ValueError(f"{name} must be a whole number of 0 or more (None for no limit).")
        self.core = core
        self.sid = sid
        self.face = face
        self.as_ = as_
        self.log = log
        self.decision_model = decision_model or tx.DECISION_MODEL
        self.condition_model = condition_model or tx.CONDITION_MODEL
        self.calls = 0
        self.usage = {"input_tokens": 0, "output_tokens": 0}
        #: Model calls sent, billed or not: what the budget counts.
        self.asked = 0
        self.max_calls = max_calls
        self.max_tokens = max_tokens
        self.options = options
        #: What each premise needs, once a decision has said: it is not bought twice in one run.
        self._kinds: dict[str, tuple[str, float]] = {}

    def _state(self, route: str) -> str:
        return f"/v1/states/{seg(self.sid)}{route}"

    def item(self, key: str) -> str:
        """.../items/{key}, the key encoded: a key may hold a ``/``."""
        return self._state(f"/items/{seg(key)}")

    def _as(self) -> dict[str, str]:
        return {"as": self.as_} if self.as_ else {}

    def _spend(self) -> None:
        """Refuse a model call the budget has no room for, before it is sent."""
        if self.max_calls is not None and self.asked >= self.max_calls:
            raise HeadwatersError(
                0,
                f"Stopped before model call {self.asked + 1}: the budget is {self.max_calls} model calls (max_calls). What was written stays in the state.",
                code="budget_exceeded",
            )
        used = self.usage["input_tokens"] + self.usage["output_tokens"]
        if self.max_tokens is not None and used >= self.max_tokens:
            raise HeadwatersError(
                0,
                f"Stopped after {used} tokens: the budget is {self.max_tokens} (max_tokens). What was written stays in the state.",
                code="budget_exceeded",
            )
        self.asked += 1

    async def send(
        self,
        method: str,
        path: str,
        body: Optional[Mapping[str, Any]] = None,
        params: Optional[Mapping[str, Any]] = None,
    ) -> dict[str, Any]:
        b: Any = dict(body or {}) if method in ("POST", "PATCH") else UNSET
        # a write of options names no model and calls none; every other call to these routes does
        if path in MODEL_PATHS and isinstance(b, dict) and "model" in b:
            self._spend()
        data = await self.core.request(Req(method, path, query=params, body=b, check_held=path in MODEL_PATHS, options=self.options))
        d: dict[str, Any] = data if isinstance(data, dict) else {}
        u = d.get("usage")
        if isinstance(u, dict) and path in MODEL_PATHS:
            i = int(u.get("input_tokens") or 0)
            o = int(u.get("output_tokens") or 0)
            if i + o > 0:
                self.calls += 1
            self.usage["input_tokens"] += i
            self.usage["output_tokens"] += o
        return d

    async def premises(self) -> dict[str, dict[str, Any]]:
        d = await self.send("GET", self._state("/items"), params={"format": "json", "all": "true"})
        data = [x for x in _list(d.get("data")) if isinstance(x, dict)]
        out: dict[str, dict[str, Any]] = {}
        for p in data:
            if p.get("type") == "premise" and "key" in p:
                out[str(p["key"])] = {**p, "messages": []}
        for m in data:
            if m.get("type") != "message":
                continue
            for k in _list(m.get("about")):
                if k in out:
                    out[k]["messages"].append({"role": m.get("role"), "author": m.get("author")})
        return out

    async def text(self, key: Optional[str] = None, up: bool = False, depth: Optional[int] = None) -> str:
        """The state as a model reads it (GET .../items, format context: each premise with what
        it says): whole, one premise's branch, or with ``up`` the path from its root down to it
        and the messages about it."""
        q: dict[str, Any] = {"format": "context"}
        if key is not None:
            q["key"] = key
            if up:
                q["up"] = "true"
            elif depth is not None:
                q["depth"] = str(depth)
        d = await self.send("GET", self._state("/items"), params=q)
        t = d.get("text")
        return "" if t is None else str(t)

    async def state(self, key: Optional[str] = None) -> str:
        """The state a model call about ``key`` is given: the path from its root down to it, then
        its branch. Without a key, the whole causal state's text."""
        if key is None:
            return await self.text()
        return "\n\n".join(x for x in (await self.text(key, up=True), await self.text(key)) if x)

    async def situation(self, key: Optional[str] = None) -> str:
        """Deprecated: the old name of ``state``."""
        warnings.warn("situation() is deprecated; use state()", DeprecationWarning, stacklevel=2)
        return await self.state(key)

    async def propose(self, key: str, question: Optional[str], max: Optional[int] = None, see: bool = False) -> list[Option]:
        """The face's options for ``key``: shown the path down to it, never its children; or
        with ``see`` its branch too (the gap check must see what is already listed)."""
        body: dict[str, Any] = {
            "model": f"{self.face}:maestro-1",
            "state": await self.state(key) if see else await self.text(key, up=True),
        }
        if question:
            body["instructions"] = question
        if max:
            body["max_choices"] = max
        d = await self.send("POST", "/v1/choices", body)
        return [
            {"name": c.get("name"), "description": c.get("description")}  # type: ignore[typeddict-item]
            for c in _list(d.get("choices"))
            if isinstance(c, dict)
        ]

    async def own_question(self, key: str) -> str:
        """The face's own question for ``key`` (no question asked)."""
        d = await self.send("POST", "/v1/choices", {"model": f"{self.face}:maestro-1", "state": await self.text(key, up=True)})
        q = d.get("question")
        return "" if q is None else str(q)

    async def write(self, into: str, kind: str, options: Sequence[Option]) -> tuple[list[str], list[str]]:
        """The options as premises under ``into``, in batches (POST .../items, all or none). An
        option whose key or text is a child's already there is matched, not written; one whose
        key is a premise elsewhere is refused, since a premise has one parent (as the MCP server
        writes them). -> (new, matched)."""
        if not options:
            return [], []
        P = await self.premises()
        kids = tx.children(P, into)
        said: dict[str, str] = {}
        for c in kids:
            if c in P:
                said[_said(P[c].get("value"))] = c
        matched: list[str] = []
        send: list[Option] = []
        for o in options:
            t = _said(o.get("description"))
            was = o["name"] if o["name"] in kids else (said.get(t) if t else None)
            if was is not None:
                if was not in matched:
                    matched.append(was)
                continue
            if o["name"] in P or any(x["name"] == o["name"] for x in send):
                self.log(f'"{o["name"]}" already exists elsewhere in the state, and was not written under "{into}": a premise has one parent.')
                continue
            if t:
                said[t] = o["name"]
            send.append(o)
        written: list[str] = []
        for i in range(0, len(send), tx.MAX_BATCH):
            items = [
                {
                    "type": "premise",
                    "key": o["name"],
                    "value": o.get("description") or o["name"],
                    kind: into,
                    "status": "assumed" if kind == "or" else "unresolved",
                    **self._as(),
                }
                for o in send[i : i + tx.MAX_BATCH]
            ]
            await self.send("POST", self._state("/items"), {"items": items})
            written.extend(str(x["key"]) for x in items)
        return written, matched

    async def decide(self, questions: list[dict[str, Any]], depends_on: list[str], model: Optional[str] = None) -> list[dict[str, Any]]:
        """A decision over the state's text around ``depends_on[0]``; each answer is written back
        as a ``decision`` item that depends on ``depends_on``."""
        answers: list[dict[str, Any]] = (await self.decided(questions, depends_on, model))["answers"]
        return answers

    async def decided(
        self, questions: Sequence[Mapping[str, Any]], depends_on: Sequence[str], model: Optional[str] = None, state: Optional[str] = None,
        situation: Optional[str] = None,
    ) -> dict[str, Any]:
        """decide, with the decision items written back: -> {answers, ids: {name: dec id},
        items: {name: item}, response}."""
        m = model or f"{self.face}:maestro-1/{self.decision_model}"
        state = state if state is not None else situation  # `situation` is the deprecated name
        input_ = state if state is not None else await self.state(depends_on[0] if depends_on else None)
        d = await self.send("POST", "/v1/decisions", {"model": m, "input": input_, "questions": [dict(q) for q in questions]})
        answers = [a for a in _list(d.get("answers")) if isinstance(a, dict)]
        by_name = {str(q.get("name")): q for q in questions}
        back: list[tuple[str, dict[str, Any]]] = []
        for a in answers:
            q = by_name.get(str(a.get("name")))
            it = written_back(q, a) if q is not None and a.get("type") != "refusal" else None
            if it is not None:
                back.append((str(a.get("name")), {**it, "model": m, **({"depends_on": list(depends_on)} if depends_on else {}), **self._as()}))
        ids: dict[str, str] = {}
        for i in range(0, len(back), tx.MAX_BATCH):
            part = back[i : i + tx.MAX_BATCH]
            got = await self.send("POST", self._state("/items"), {"items": [it for _, it in part]})
            written = _list(got.get("items"))
            for j, (name, _it) in enumerate(part):
                w = written[j] if j < len(written) else None
                if isinstance(w, dict) and w.get("id"):
                    ids[name] = str(w["id"])
        return {"answers": answers, "ids": ids, "items": dict(back), "response": d}

    async def predicates(self, texts: Sequence[str], depends_on: list[str], model: Optional[str] = None) -> list[float]:
        out: list[float] = []
        for i in range(0, len(texts), tx.MAX_PREDICATES):
            part = texts[i : i + tx.MAX_PREDICATES]
            ans = await self.decide(
                [{"type": "predicate", "name": f"q{i + j}", "instructions": t} for j, t in enumerate(part)], depends_on, model
            )
            for j in range(len(part)):
                a = next((x for x in ans if x.get("name") == f"q{i + j}"), None)
                # a missing p is no answer: read as 0 it would cut a sub-goal in the recheck
                p = None if a is None or a.get("type") == "refusal" else _probability(a.get("probability"))
                if p is None:
                    raise HeadwatersError(503, f"the decision model gave no answer to q{i + j}; retry")
                out.append(p)
        return out

    async def choice(self, name: str, instructions: str, values: Sequence[tuple[str, str]], depends_on: list[str]) -> dict[str, float]:
        ans = await self.decide(
            [
                {
                    "type": "choice",
                    "name": name,
                    "instructions": instructions,
                    "choices": [{"value": v, "description": d[:1000]} for v, d in values],
                }
            ],
            depends_on,
        )
        a = next((x for x in ans if x.get("name") == name), None)
        if a is None or a.get("type") == "refusal":
            raise HeadwatersError(503, f"the decision model gave no answer to {name}; retry")
        probs: dict[str, float] = {}
        for p in _list(a.get("probabilities")):
            if not isinstance(p, dict):
                continue
            v = _probability(p.get("probability"))
            if v is None:
                raise HeadwatersError(503, f'the decision model gave no p for "{p.get("value")}" in {name}; retry')
            probs[str(p.get("value"))] = v
        return probs

    async def kind(self, key: str) -> tuple[str, float]:
        """What the premise needs, and its p."""
        known = self._kinds.get(key)
        if known is not None:
            return known
        probs = await self.choice("kind", tx.fill(tx.KIND, {"P": key}), [(v, d) for _, v, d in tx.KIND_OPTIONS], [key])
        order = sorted(probs, key=lambda k: -probs[k])
        best = order[0] if order else None
        k = next((o for o in tx.KIND_OPTIONS if o[1] == best), None)
        if k is None or best is None:
            raise HeadwatersError(503, f'the decision model chose no refinement for "{key}"; retry')
        self._kinds[key] = (k[0], probs[best])
        return k[0], probs[best]

    async def judged(self, key: str, opts: Sequence[Option]) -> tuple[list[Option], list[str]]:
        """Each proposal through both judges. -> (kept, dropped names)."""
        if not opts:
            return [], []
        texts = [t for o in opts for t in (tx.condition(tx.NEEDED, key, o), tx.condition(tx.GATE, key, o))]
        ps = await self.predicates(texts, [key], f"{self.face}:maestro-1/{self.condition_model}")
        kept = [o for i, o in enumerate(opts) if min(ps[2 * i], ps[2 * i + 1]) >= tx.AT]
        return kept, [o["name"] for o in opts if not any(o is k for k in kept)]

    async def question(self, key: str, also: Sequence[str] = ()) -> str:
        """The questions to put to the human, and a decision picks one."""
        q = tx.fill(tx.AWAIT_QUESTION, {"P": key, "who": tx.WHO})
        deps = [key, *also]
        d = await self.send(
            "POST",
            "/v1/choices",
            {"model": f"{self.face}:maestro-1", "state": await self.state(key), "instructions": q, "max_choices": tx.AWAIT_MAX},
        )
        opts = [c for c in _list(d.get("choices")) if isinstance(c, dict)]
        if not opts:
            raise HeadwatersError(503, f'the face proposed no question about "{key}"; retry')
        best = opts[0]
        if len(opts) > 1:
            probs = await self.choice("question", q, [(str(o.get("name")), _str(o.get("description"))) for o in opts], deps)
            for o in opts[1:]:
                if probs.get(str(o.get("name")), 0) > probs.get(str(best.get("name")), 0):
                    best = o
        return tx.asked(best)

    async def edit(self, key: str, body: Mapping[str, Any]) -> dict[str, Any]:
        """Change a premise (PATCH .../items/{key}). A ``note`` is a message item about it."""
        rest = {k: v for k, v in body.items() if k != "note"}
        note = body.get("note")
        out: dict[str, Any] = {}
        if rest:
            out = await self.send("PATCH", self.item(key), {**rest, **self._as()})
        if isinstance(note, str) and note:
            about = rest["to"] if isinstance(rest.get("to"), str) else key
            got = await self.send("POST", self._state("/items"), {"type": "message", "role": "assistant", "content": note, "about": about, **self._as()})
            out = out or got
        return out

    async def add(self, body: Mapping[str, Any]) -> dict[str, Any]:
        return await self.send("POST", self._state("/items"), {"type": "premise", **body, **self._as()})

    async def search(self, text: str, within: Optional[str] = None) -> list[tuple[str, float]]:
        """The premises that best match ``text``, by meaning: [(key, score)], best first."""
        params: dict[str, Any] = {"query": text, "format": "json"}
        if within:
            params["key"] = within
        d = await self.send("GET", self._state("/items"), params=params)
        return [(str(m.get("key")), float(m.get("score") or 0)) for m in _list(d.get("matches")) if isinstance(m, dict)]

    async def await_human(self, key: str, also: Sequence[str] = ()) -> str:
        q = await self.question(key, also)
        await self.edit(key, {"await": "human", "note": q})
        return q

    async def weigh(self, key: str, model: Optional[str] = None) -> dict[str, Any]:
        """Rank an OR premise's candidates: a decision over its path and branch, written back as
        a decision item, then each candidate's p on its edge, naming that item (as the MCP
        server's maestro_decide does). -> {weights, decision, response}."""
        branch = await self.send("GET", self._state("/items"), params={"key": key, "depth": "1", "format": "json"})
        rows = {str(d.get("key")): d for d in _list(branch.get("data")) if isinstance(d, dict) and d.get("type") == "premise"}
        me = rows.get(key)
        if me is None:
            raise HeadwatersError(404, f'no premise "{key}" in this state')
        cands = [str(c) for c in _list(me.get("candidates"))]
        if me.get("op") != "or" or len(cands) < 2:
            raise HeadwatersError(422, f'"{key}" has no candidates to rank: rank an OR premise with two or more')
        question = {
            "type": "choice",
            "name": "rank",
            "instructions": f'Which candidate for "{key}" should be tried first?',
            "choices": [{"value": c, "description": _str((rows.get(c) or {}).get("value") or c)[:2000]} for c in cands],
        }
        got = await self.decided([question], [key], model)
        item = got["items"].get("rank")
        if item is None:
            raise HeadwatersError(503, "the ranking was not written: the decision model gave no probabilities; retry")
        decision = got["ids"].get("rank")
        weights: dict[str, float] = {}
        for c in cands:
            p = item["p"].get(c)
            if not isinstance(p, (int, float)):
                continue
            await self.send("PATCH", self.item(c), {"p": p, **({"decision": decision} if decision else {}), **self._as()})
            weights[c] = float(p)
        return {"weights": weights, "decision": decision, "response": got["response"]}


def written_back(q: Mapping[str, Any], ans: Mapping[str, Any]) -> Optional[dict[str, Any]]:
    """An answered /v1/decisions question as a ``decision`` item to write back: its options,
    the one chosen and each one's p (as the MCP server writes them). None for an answer with none."""
    t = q.get("type")
    chosen: Optional[str]
    if t == "choice":
        options = [str(c.get("value")) for c in _list(q.get("choices")) if isinstance(c, dict)]
        p = {str(x.get("value")): x["probability"] for x in _list(ans.get("probabilities")) if isinstance(x, dict) and isinstance(x.get("probability"), (int, float))}
        chosen = ans.get("choice") if isinstance(ans.get("choice"), str) else None
    elif t == "predicate":
        x = _probability(ans.get("probability"))
        if x is None:
            return None
        options = ["true", "false"]
        p = {"true": x, "false": round(1 - x, 6)}
        chosen = "true" if x >= 0.5 else "false"
    elif t == "score":
        options = [str(lv.get("label")) for lv in _list(q.get("levels")) if isinstance(lv, dict)]
        p = {str(x.get("label")): x["probability"] for x in _list(ans.get("probabilities")) if isinstance(x, dict) and isinstance(x.get("probability"), (int, float))}
        chosen = max(p, key=lambda k: p[k]) if p else None
    else:
        return None
    kept = {k: v for k, v in p.items() if k in options}
    if not options or not kept:
        return None
    out: dict[str, Any] = {"type": "decision", "question": _instructions_of(q), "options": options}
    if chosen is not None and chosen in options:
        out["chosen"] = chosen
    out["p"] = kept
    return out


def _instructions_of(q: Mapping[str, Any]) -> str:
    i = q.get("instructions")
    if isinstance(i, list):
        i = " ".join(str(x.get("text") if isinstance(x, dict) else x) for x in i)
    return str(i or q.get("name") or "the decision")


def _probability(x: Any) -> Optional[float]:
    """A p the decision model sent: a number in [0, 1], or None for none."""
    if isinstance(x, bool) or not isinstance(x, (int, float)):
        return None
    f = float(x)
    return f if 0.0 <= f <= 1.0 else None


def _str(v: Any) -> str:
    return "" if v is None else str(v)


def _said(v: Any) -> str:
    return re.sub(r"[.\s]+$", "", tx.norm(_str(v)))


# ---- the refine loop ------------------------------------------------------------------------


async def refine(L: AsyncLoop, key: str) -> list[str]:
    """state:refine: -> the lines it reports. Raises HeadwatersError on a refusal."""
    P = await L.premises()
    n = P.get(key)
    if not n:
        raise HeadwatersError(404, f'no premise "{key}" in this state')
    if n.get("role") == "test":
        raise HeadwatersError(422, f'"{key}" is a test: it is a leaf, settled by its runs (state:edit --status --tested)')
    if n.get("role") is None and n.get("origin") == "human":
        raise HeadwatersError(422, f'"{key}" is the human\'s word, an axiom: nothing refines it')
    if n.get("refinement") == "incomplete" and n.get("op") == "and" and tx.children(P, key):
        return await _recheck(L, key, P)
    # a premise already refined one way keeps its one operator: no needs decision, the same kind again
    if n.get("op") == "and":
        return await _refine_and(L, key)
    if n.get("op") == "or":
        return await _refine_or(L, key)
    kind, p = await L.kind(key)
    L.log(f'"{key}" needs {tx.KIND_LINE[kind]} (p {tx.p_round(p)}).')
    if kind == "and":
        return await _refine_and(L, key)
    if kind == "or":
        return await _refine_or(L, key)
    if kind == "test":
        return await _refine_test(L, key, P)
    q = await L.await_human(key)
    return [f'Only the human can settle "{key}": it awaits their answer to: {q}']


def _quoted(keys: Sequence[str]) -> str:
    return ", ".join(f'"{k}"' for k in keys)


async def _refine_and(L: AsyncLoop, key: str) -> list[str]:
    out: list[str] = []
    opts = tx.strip_options(await L.propose(key, tx.named(tx.fill(tx.AND, {"P": key}))), tx.AND_LEAD)
    kept, dropped = await L.judged(key, opts)
    new, matched = await L.write(key, "and", kept)
    out.append(
        f"The face proposed {len(opts)} condition(s); {len(kept)} passed both judges."
        + (f" Not written: {_quoted(dropped)}." if dropped else "")
        + (f" Matched one already there: {_quoted(matched)}." if matched else "")
    )
    added, sufficient, lines, empty = await _gap_loop(L, key)
    out.extend(lines)
    for c in [*new, *added]:
        ck, cp = await L.kind(c)
        if ck == "human":
            q = await L.await_human(c)
            out.append(f'Only the human can settle "{c}" (p {tx.p_round(cp)}): it awaits their answer to: {q}')
        elif ck == "or":
            out.append(f'"{c}" needs alternatives (state:refine "{c}").')
    if empty:
        return out
    out.append(
        f'Together they are sufficient for "{key}".'
        if sufficient
        else f"After {tx.GAP_ROUNDS} rounds the gap check still finds conditions they leave out: its refinement is incomplete."
    )
    return out


async def _gap_loop(L: AsyncLoop, key: str) -> tuple[list[str], bool, list[str], bool]:
    """The gap check, under the two judges: what the listed conditions leave out, judged,
    written, until a round adds nothing (at most GAP_ROUNDS); it records the refinement.
    -> (added, sufficient, lines, empty)."""
    added: list[str] = []
    lines: list[str] = []
    sufficient = False
    for _round in range(1, tx.GAP_ROUNDS + 1):
        gaps = tx.strip_options(await L.propose(key, tx.named(tx.fill(tx.GAP_PROPOSE, {"P": key})), tx.GAP_MAX, True), tx.AND_LEAD)
        passing, _dropped = await L.judged(key, gaps)
        if not passing:
            sufficient = True
            break
        more, _m = await L.write(key, "and", passing)
        if not more:
            sufficient = True
            break
        lines.append(f"The gap check added {_quoted(more)}.")
        added.extend(more)
    P = await L.premises()
    if key in P and not tx.children(P, key):
        # nothing passed: there is no refinement to call sufficient
        lines.append(f'No condition passed both judges, so "{key}" has no refinement; nothing was recorded.')
        return added, False, lines, True
    await L.edit(key, {"refinement": "complete" if sufficient else "incomplete", "refined_by": "refine"})
    return added, sufficient, lines, False


async def _refine_or(L: AsyncLoop, key: str) -> list[str]:
    out: list[str] = []
    opts = tx.strip_options(await L.propose(key, tx.named(tx.fill(tx.OR, {"P": key}))), tx.OR_LEAD)
    new, matched = await L.write(key, "or", opts)
    out.append(f'Wrote {len(new)} candidate(s) under "{key}"' + (f"; {len(matched)} matched one already there." if matched else "."))
    await L.edit(key, {"refinement": "complete", "refined_by": "refine"})
    P = await L.premises()
    if len(tx.children(P, key)) < 2:
        return out
    out.extend(await rank(L, key, True))
    return out


async def rank(L: AsyncLoop, key: str, await_on_tie: bool = False) -> list[str]:
    """A decision ranks the candidates: the top one is next to try, and its tests settle it.
    With ``await_on_tie`` (refine's meanings, where which meaning is meant is the human's to
    say), no clear winner makes the premise await the human."""
    probs: dict[str, float] = (await L.weigh(key))["weights"]
    order = sorted(probs, key=lambda k: -probs[k])
    out = ["Ranked: " + ", ".join(f'"{k}" (p {tx.p_round(probs[k])})' for k in order) + "."]
    if await_on_tie and not tx.clear_winner(probs):
        q = await L.await_human(key)
        out.append(f'No candidate is clearly ahead, so only the human can settle which is meant: "{key}" awaits their answer to: {q}')
    return out


async def _refine_test(L: AsyncLoop, key: str, P: Premises) -> list[str]:
    opts = await L.propose(key, tx.fill(tx.TEST, {"P": key}), 1)
    if not opts:
        raise HeadwatersError(503, f'the face proposed no test for "{key}"; retry')
    first = opts[0]
    raw = _str(first.get("description") if first.get("description") is not None else first.get("name"))
    desc = tx.strip_lead(raw, tx.TEST_LEAD)
    statement, reads = tx.reads_of(desc)
    name = (tx.plain_key(statement) if desc != raw else "") or tx.plain_key(_str(first.get("name")))
    # a test already under it that says the same is not written again
    tests = [c for c in tx.children(P, key) if c in P and P[c].get("role") == "test"]
    if tests:
        same = next((t for t in tests if tx.norm(t) == tx.norm(statement) or tx.norm(_str(P[t].get("value"))) == tx.norm(statement)), None)
        hit = same
        if hit is None:
            hit = next((k for k, s in await L.search(statement, key) if k in tests and s >= tx.SIMILAR_AT), None)
        if hit:
            await L.edit(key, {"refinement": "complete", "refined_by": "refine"})
            return [f'"{key}" is settled by one test: the face proposed "{name}", which matches the test already under it, "{hit}". Nothing was written twice.']
    # its inputs: each "Reads:" name matched by meaning to a premise that is neither below nor above it
    below = set(tx.descendants(P, key)) | {key}
    above = set(tx.ancestors(P, key)) | {key}
    ins: list[str] = []
    left: list[str] = []
    for r in reads:
        exact = next((k for k in P if tx.norm(k) == tx.norm(r)), None)
        hit2 = exact if exact and tx.usable_input(P, exact, below, above) else None
        if not hit2:
            hit2 = next((k for k, s in await L.search(r) if s >= tx.SIMILAR_AT and tx.usable_input(P, k, below, above)), None)
        if hit2 and hit2 not in ins:
            ins.append(hit2)
        elif not hit2:
            left.append(r)
    tk = name
    i = 2
    while tk in P:
        tk = f"{name} ({i})"
        i += 1
    body: dict[str, Any] = {"key": tk, "value": desc, "description": f"the test of {key}", "role": "test", "and": key}
    if ins:
        body["on"] = ins
    await L.add(body)
    await L.edit(key, {"refinement": "complete", "refined_by": "refine"})
    out = [
        f'"{key}" is settled by one test, "{tk}": {desc}',
        f"It reads {_quoted(ins)}." if ins else "It reads no premise of this state.",
    ]
    if left:
        out.append(f'On its "Reads:" line, {_quoted(left)} match no premise of this state.')
    return out


async def _recheck(L: AsyncLoop, key: str, P: Premises) -> list[str]:
    """The recheck: a rewritten goal. Each AND sub-goal checked against the new value; one it no
    longer needs is cut (deleted when nothing else rests on it); then the gap check."""
    out: list[str] = []
    now = _str(P[key].get("value"))

    # only what the agent wrote is cut: never a test, the human's word or what they said, or a
    # sub-goal that has its own refinement
    def human(c: str) -> bool:
        msgs = P[c].get("messages") or []
        return P[c].get("origin") == "human" or any(isinstance(m, dict) and (m.get("author") == "human" or m.get("role") == "user") for m in msgs)

    kids = [c for c in tx.children(P, key) if c in P and P[c].get("role") != "test" and not human(c) and not tx.children(P, c)]
    if kids:
        still = await L.predicates(
            [tx.fill(tx.RECHECK, {"P": key, "new": now, "k": c, "v": _str(P[c].get("value"))}) for c in kids], [key, *kids]
        )
        for i, c in enumerate(kids):
            if 1 - still[i] < tx.AT:
                continue
            shared = any(
                k != key and (c in tx.children(P, k) or c in (p.get("on") or [])) for k, p in P.items()
            )
            if shared:
                await L.edit(
                    key,
                    {"note": f'"{c}" may no longer be needed for "{key}" as it now reads (p {tx.p_round(1 - still[i])}); other premises rest on it, so it stays.'},
                )
                out.append(f'"{c}" may no longer be needed, but other premises rest on it, so it stays (noted).')
            else:
                await L.send("DELETE", L.item(c), params=L._as())
                out.append(f'Cut "{c}": "{key}" no longer needs it as it now reads (p {tx.p_round(1 - still[i])}).')
    _added, sufficient, lines, _empty = await _gap_loop(L, key)
    out.extend(lines)
    out.append(
        f'Its sub-goals make "{key}" true as it now reads: its refinement is complete again.'
        if sufficient
        else f"After {tx.GAP_ROUNDS} rounds the gap check still finds conditions they leave out: its refinement is incomplete."
    )
    return out


# ---- state:refine -r ------------------------------------------------------------------------


async def refine_tree(
    L: AsyncLoop,
    root: str,
    depth: Optional[int],
    log: Log = _nolog,
    into: Optional[tuple[list[str], list[str], list[str]]] = None,
) -> tuple[list[str], list[str], list[str]]:
    """state:refine -r : breadth first from ``root``, down to ``depth`` levels below it (None:
    no limit). A branch stops at a test, the human's fact or an await; on an OR premise only its
    next candidate is refined. A premise already refined is not refined again: its children are
    visited. -> (refined, awaits, beyond). ``into`` is filled in place, so a caller holds what was
    done when a refusal stops the walk."""
    refined, awaits, beyond = into if into is not None else ([], [], [])
    seen: set[str] = set()
    level = [root]
    d = 0
    while level:
        nxt: list[str] = []
        for key in level:
            if key in seen:
                continue
            seen.add(key)
            P = await L.premises()
            n = P.get(key)
            # the premise asked for must exist; one below it may have been cut since it was listed
            if not n and key == root and d == 0:
                raise HeadwatersError(404, f'no premise "{key}" in this state')
            if not n or tx.stops(n):
                if n and n.get("await") and key not in awaits:
                    awaits.append(key)
                continue
            done = n.get("refinement") == "complete" and bool(tx.children(P, key))
            if not done and depth is not None and d >= depth:
                beyond.append(key)
                continue
            if not done:
                log(f"== {key}")
                for line in await refine(L, key):
                    log(line)
                refined.append(key)
                P = await L.premises()
                n = P.get(key)
            if not n:
                continue
            if n.get("await"):
                if key not in awaits:
                    awaits.append(key)
                continue
            if n.get("op") == "or":
                c = n.get("next_to_try")
                if c:
                    nxt.append(str(c))
            elif n.get("op") == "and":
                nxt.extend(c for c in tx.children(P, key) if c in P and not tx.stops(P[c]))
                for c in tx.children(P, key):
                    if c in P and P[c].get("await") and c not in awaits:
                        awaits.append(c)
        level = nxt
        d += 1
    return refined, awaits, beyond
