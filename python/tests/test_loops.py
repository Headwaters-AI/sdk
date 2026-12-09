"""wait_until_done, and the state loops' requests. Sync and async both."""

from __future__ import annotations

from typing import Any

import pytest

from headwaters_ai import CompileStopped, CompileWaitTimeout

from .conftest import Api, json_reply, run


def test_wait_reads_the_cheap_status_route_until_compiled_reporting_each_change(api: Api) -> None:
    base = {"id": "d", "alias": "a", "starts_at": None, "rush": False}
    hw = api.client(
        [
            json_reply({**base, "status": "queued", "progress": 0}),
            json_reply({**base, "status": "compiling", "progress": 0.5}),
            json_reply({**base, "status": "compiling", "progress": 0.5}),
            json_reply({**base, "status": "compiled", "progress": 1}),
        ]
    )
    seen: list[tuple[object, object]] = []
    done = run(hw.compile.documents.wait_until_done("d", interval=1, on_progress=lambda p: seen.append((p.status, p.progress))))
    assert done.status == "compiled"
    assert all(s.path == "/v1/compile/documents/d" and s.query == {"status_only": "true"} for s in api.sent)
    assert seen == [("queued", 0), ("compiling", 0.5), ("compiled", 1)]
    assert [w for w, _ in api.waits] == []  # the wait's own sleeps are not transport waits
    assert len(api.sent) == 4


def test_wait_goes_through_a_failure_the_server_is_retrying_and_stops_on_one_it_is_not(api: Api) -> None:
    base = {"id": "t", "alias": "a", "progress": 0, "starts_at": None, "rush": False}
    hw = api.client(
        [
            json_reply({**base, "status": "failed", "finishing": True}),
            json_reply({**base, "status": "failed", "finishing": False, "stall_reason": "source too short"}),
        ]
    )
    with pytest.raises(CompileStopped) as ei:
        run(hw.compile.threads.wait_until_done("t", interval=0.01))
    assert ei.value.status == "failed"
    assert "source too short" in str(ei.value)
    assert len(api.sent) == 2


def test_a_paused_compile_stops_the_wait_and_a_wait_that_runs_out_says_the_compile_goes_on(api: Api) -> None:
    base = {"id": "d", "alias": "a", "progress": 0.1, "starts_at": None, "rush": False}
    hw = api.client([json_reply({**base, "status": "paused"})])
    with pytest.raises(CompileStopped):
        run(hw.compile.documents.wait_until_done("d"))
    hw = api.client([json_reply({**base, "status": "compiling"})])
    with pytest.raises(CompileWaitTimeout, match="goes on"):
        run(hw.compile.documents.wait_until_done("d", interval=1, timeout=3))


def _p(key: str, **more: Any) -> dict[str, Any]:
    return {"type": "premise", "key": key, "role": None, "origin": "agent", "op": None, "children": [], "on": [], **more}


def test_rank_reads_the_premises_asks_a_decision_that_names_the_premise_then_each_p(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"object": "list", "data": [_p("the menu", op="or", candidates=["a", "b"], children=["a", "b"]), _p("a", value="pasta"), _p("b", value="curry")]}),
            json_reply({"answers": [{"name": "rank", "type": "choice", "choice": "a", "probabilities": [{"value": "a", "probability": 0.7}, {"value": "b", "probability": 0.3}]}],
                        "usage": {"input_tokens": 10, "output_tokens": 2}, "causal_state": {"id": "fs_1", "premises": 3, "written": ["dec_1"]}}),
            json_reply({"object": "state.reply", "text": "ok"}),
            json_reply({"object": "state.reply", "text": "ok"}),
        ]
    )
    r = run(hw.states.rank("fs_1", "the menu", face="home-cook"))
    s = api.sent
    assert [(x.method, x.path) for x in s] == [("GET", "/v1/states/fs_1/items"), ("POST", "/v1/decisions"), ("PATCH", "/v1/states/fs_1/items/a"), ("PATCH", "/v1/states/fs_1/items/b")]
    assert s[0].query == {"format": "json", "all": "true"}
    assert s[1].body == {"model": "@home-cook:maestro-1/jev-latest", "questions": [{"type": "choice", "name": "rank", "instructions": 'Which candidate for "the menu", if it works, settles it on its own and is most likely to work?',
                         "choices": [{"value": "a", "description": "pasta"}, {"value": "b", "description": "curry"}]}],
                         "causal_state": {"id": "fs_1", "keys": ["the menu"]}, "depends_on": ["the menu"]}
    assert s[2].body == {"p": 0.7, "decision": "dec_1"} and s[3].body == {"p": 0.3, "decision": "dec_1"}
    assert r.result[0] == 'Ranked: "a" (p 0.7), "b" (p 0.3).'
    assert r.calls == 1


def test_choices_names_the_premise_as_the_causal_state_records_nothing_itself_and_writes_one_batch(api: Api) -> None:
    menu = _p("the menu")
    hw = api.client(
        [
            json_reply({"object": "list", "data": [menu]}),
            json_reply({"choices": [{"name": "pasta", "description": "Pasta primavera."}], "usage": {"input_tokens": 5, "output_tokens": 5}, "causal_state": {"written": ["cho_1", "cho_1"]}}),
            json_reply({"object": "list", "data": [menu]}),
            json_reply({"object": "list", "data": [], "matches": []}),
            json_reply({"object": "state.reply", "text": "ok", "items": [{"type": "premise", "key": "pasta"}]}),
            json_reply({"object": "state.reply", "text": "ok"}),
        ]
    )
    r = run(hw.states.choices("fs_1", "the menu", face="@cook", question="What to cook?", author="ada"))
    s = api.sent
    assert [(x.method, x.path) for x in s] == [("GET", "/v1/states/fs_1/items"), ("POST", "/v1/choices"), ("GET", "/v1/states/fs_1/items"),
                                                ("GET", "/v1/states/fs_1/items"), ("POST", "/v1/states/fs_1/items"), ("PATCH", "/v1/states/fs_1/items/the menu")]
    assert s[1].body["causal_state"] == {"id": "fs_1", "keys": ["the menu"]} and "state" not in s[1].body
    assert s[1].body["instructions"].startswith("What to cook?\n")
    assert s[3].query == {"query": "pasta: Pasta primavera.", "format": "json"}
    assert s[4].body == {"items": [{"type": "premise", "key": "pasta", "value": "Pasta primavera.", "or": "the menu", "status": "assumed", "author": "ada"}]}
    assert s[5].url.raw_path.decode() == "/v1/states/fs_1/items/the%20menu"
    assert s[5].body == {"refinement": "complete", "refined_by": "choices", "author": "ada"}
    assert r.result[-1] == 'Wrote 1 candidate(s) under "the menu": "pasta".'


def test_the_parts_the_caller_chose_are_sent_in_place_of_the_keys(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"data": [_p("the menu", op="or", candidates=["a", "b"], children=["a", "b"]), _p("a"), _p("b")]}),
            json_reply({"answers": [{"name": "rank", "type": "choice", "probabilities": [{"value": "a", "probability": 0.5}, {"value": "b", "probability": 0.5}]}]}),
            json_reply({}),
        ]
    )
    run(hw.states.rank("fs_1", "the menu", face="@cook", parts={"graph": True, "log": True}))
    assert api.sent[1].body["causal_state"] == {"id": "fs_1", "graph": True, "log": True}


def test_a_proposal_whose_key_is_a_premise_elsewhere_is_not_written(api: Api) -> None:
    data = {"object": "list", "data": [_p("the menu"), _p("pasta")]}
    hw = api.client(
        [
            json_reply(data),
            json_reply({"choices": [{"name": "pasta", "description": "Pasta."}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply(data),
            json_reply({"object": "list", "data": [], "matches": []}),
        ]
    )
    r = run(hw.states.choices("fs_1", "the menu", face="@cook", question="q"))
    assert [x for x in api.sent if x.method == "POST" and x.path.endswith("/items")] == []
    assert any('"pasta" is "pasta", a premise elsewhere in the state; a premise has one parent' in line for line in r.steps)


def test_an_option_that_is_the_same_condition_as_a_premise_elsewhere_by_a_gated_decision_is_not_written(api: Api) -> None:
    data = {"object": "list", "data": [_p("the menu"), _p("noodles", value="Pasta of any kind.")]}
    hw = api.client(
        [
            json_reply(data),
            json_reply({"choices": [{"name": "pasta", "description": "Pasta."}]}),
            json_reply(data),
            json_reply({"object": "list", "data": [], "matches": [{"key": "noodles", "score": 0.9}]}),
            json_reply({"id": "fs_1", "input": {"text": "the menu, noodles"}}),
            json_reply({"answers": [{"name": "q0", "type": "predicate", "probability": 0.8}]}),
            json_reply({"object": "state.reply", "items": [{"type": "decision", "id": "dec_1"}]}),
        ]
    )
    r = run(hw.states.choices("fs_1", "the menu", face="@cook", question="q"))
    s = api.sent
    assert s[4].method == "GET" and s[4].path == "/v1/states/fs_1" and s[4].query == {"format": "input", "keys": ["the menu", "noodles"]}
    assert s[5].body == {"model": "@cook:maestro-1/clef", "input": "the menu, noodles",
                         "questions": [{"type": "predicate", "name": "q0", "instructions": 'Is "pasta: Pasta." the same condition as "noodles: Pasta of any kind."?'}]}
    first = s[6].body["items"][0]
    assert first["type"] == "decision" and first["gate"] is True and first["depends_on"] == ["the menu", "noodles"]
    assert len(s) == 7
    assert any('"pasta" is "noodles", a premise elsewhere in the state (the same condition, p 0.8)' in line for line in r.steps)


# ---- what a state loop may spend -------------------------------------------------------------

from typing import Callable, Optional  # noqa: E402

import httpx  # noqa: E402

from headwaters_ai import DEFAULT_MAX_CALLS, HeadwatersError  # noqa: E402

from .conftest import Sent  # noqa: E402

GOAL = "the dinner is planned"
_NO_P: Any = object()


def _premise(key: str, **more: Any) -> dict[str, Any]:
    p: dict[str, Any] = {
        "key": key, "number": None, "value": key, "role": None, "origin": "agent", "status": "open", "truth": "unknown",
        "op": None, "children": [], "on": [], "refinement": None, "await": None,
    }
    p.update(more)
    return p


class AlwaysAnd:
    """A state server in memory (the items API) whose decision model answers every question,
    and whose face proposes ``fan`` new options to every question. Each model call reports 100
    input and 10 output tokens."""

    def __init__(
        self,
        fan: int = 8,
        premises: Optional[list[dict[str, Any]]] = None,
        messages: Optional[list[dict[str, Any]]] = None,
        probability: Any = 0.9,
        on_model_call: Optional[Callable[[int], Optional[httpx.Response]]] = None,
    ) -> None:
        self.fan = fan
        self.P = {p["key"]: p for p in (premises or [_premise(GOAL, role="goal")])}
        self.messages = list(messages or [])
        self.probability = probability
        self.on_model_call = on_model_call
        self.n = 0
        self.d = 0
        self.model_calls = 0
        self.sent: list[Sent] = []

    def model(self) -> list[Sent]:
        return [s for s in self.sent if s.path in ("/v1/choices", "/v1/decisions")]

    def __call__(self, s: Sent) -> httpx.Response:
        self.sent.append(s)
        body: dict[str, Any] = s.body if isinstance(s.body, dict) else {}
        usage = {"input_tokens": 100, "output_tokens": 10}
        if s.path in ("/v1/choices", "/v1/decisions"):
            self.model_calls += 1
            if self.on_model_call is not None:
                r = self.on_model_call(self.model_calls)
                if r is not None:
                    return r
        item = s.path.split("/items/", 1)[1] if "/items/" in s.path else None
        if s.method == "GET" and s.path == "/v1/states/fs_1":
            keys = s.query.get("keys") or []
            keys = [keys] if isinstance(keys, str) else keys
            return json_reply({"id": "fs_1", "input": {"text": "the state at " + (", ".join(keys) or "its graph")}})
        if s.method == "GET" and s.path.endswith("/items"):
            if "query" in s.query:
                return json_reply({"object": "list", "data": [], "matches": []})
            if s.query.get("format") == "context":
                return json_reply({"object": "state.items", "text": f"the state at {s.query.get('key', 'its roots')}"})
            return json_reply({"object": "list", "data": [{"type": "premise", **p} for p in self.P.values()] + self.messages})
        if s.method == "POST" and s.path.endswith("/items"):
            out = []
            for it in body.get("items") or [body]:
                if it.get("type") == "decision":
                    self.d += 1
                    out.append({"type": "decision", "id": f"dec_{self.d}"})
                    continue
                if it.get("type") == "message":
                    self.messages.append({**it, "about": [it.get("about")]})
                    out.append({"type": "message"})
                    continue
                parent = it.get("and", it.get("or"))
                self.P[it["key"]] = _premise(it["key"], value=it.get("value"), role=it.get("role"))
                if parent in self.P:
                    self.P[parent]["op"] = "and" if "and" in it else "or"
                    self.P[parent]["children"].append(it["key"])
                out.append({"type": "premise", "key": it["key"]})
            return json_reply({"object": "state.reply", "text": "ok", "items": out})
        if s.path == "/v1/choices":
            choices = []
            for _ in range(self.fan):
                self.n += 1
                choices.append({"name": f"condition {self.n}", "description": f"It holds only if: condition {self.n} is true."})
            cs = {"causal_state": {"id": "fs_1", "premises": 1, "written": ["cho_x", "cho_x"]}} if "causal_state" in body else {}
            return json_reply({"choices": choices, "question": "Which?", "usage": usage, **cs})
        if s.path == "/v1/decisions":
            answers = []
            for q in body["questions"]:
                if q["type"] == "predicate":
                    a: dict[str, Any] = {"name": q["name"], "type": "predicate"}
                    if self.probability is not _NO_P:
                        a["probability"] = self.probability
                    answers.append(a)
                else:
                    values = [str(c.get("value")) for c in q.get("choices") or []]
                    answers.append({"name": q["name"], "type": "choice", "probabilities": [
                        {"value": v, "probability": 0.91 if i == 0 else 0.09 / max(1, len(values) - 1)} for i, v in enumerate(values)
                    ]})
            written = []
            for _ in answers:
                self.d += 1
                written.append(f"dec_{self.d}")
            cs = {"causal_state": {"id": "fs_1", "premises": 1, "written": written}} if "causal_state" in body else {}
            return json_reply({"answers": answers, "usage": usage, **cs})
        if s.method == "PATCH" and item is not None:
            p = self.P.get(item)
            if p is not None and isinstance(body.get("refinement"), str):
                p["refinement"] = body["refinement"]
        if s.method == "DELETE" and item is not None:
            self.P.pop(item, None)
        return json_reply({"object": "state.reply", "text": "ok"})


def _raised(fn: Callable[[], Any]) -> HeadwatersError:
    with pytest.raises(HeadwatersError) as ei:
        run(fn())
    return ei.value


def test_max_calls_and_max_tokens_are_the_callers_and_are_checked_before_each_call(api: Api) -> None:
    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", question="Which?", rank=True, max_calls=1))
    assert e.code == "budget_exceeded"
    assert len(f.model()) == 1 and e.spent.calls == 1

    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", question="Which?", rank=True, max_tokens=100))
    assert e.code == "budget_exceeded"
    # 110 tokens a call: the first reaches 110, so a second is never sent
    assert len(f.model()) == 1
    assert e.spent.usage == {"input_tokens": 100, "output_tokens": 10}

    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", max_calls=0))
    assert f.model() == [] and e.spent.calls == 0

    with pytest.raises(ValueError):
        run(hw.states.rank("fs_1", GOAL, face="@cook", max_calls=-1))


def test_a_refusal_from_the_server_part_way_carries_what_was_spent_too(api: Api) -> None:
    f = AlwaysAnd(on_model_call=lambda n: json_reply({"detail": "Not enough credit"}, 402) if n == 2 else None)
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", question="Which?", rank=True))
    assert e.status == 402
    assert e.spent.calls == 1
    assert e.spent.usage["input_tokens"] == 100


def test_with_no_limit_set_choices_and_its_ranking_are_two_calls(api: Api) -> None:
    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    r = run(hw.states.choices("fs_1", GOAL, face="@cook", question="Which?", rank=True))
    assert len(f.model()) == 2 and r.calls == 2
    assert DEFAULT_MAX_CALLS == 200


def test_refine_was_removed(api: Api) -> None:
    """backend#2477: refining a goal is the caller's own job, guided by the skill."""
    hw = api.client([AlwaysAnd()], max_retries=0)
    assert not hasattr(hw.states, "refine")


def test_the_request_options_go_on_every_request_the_loop_sends(api: Api) -> None:
    f = AlwaysAnd(fan=1)
    hw = api.client([f], max_retries=0)
    _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", question="Which?", rank=True, max_calls=1, options={"headers": {"X-Trace": "t1"}}))
    assert f.sent and all(s.headers.get("x-trace") == "t1" for s in f.sent)


@pytest.mark.parametrize("key", ["constructor", "__class__", "get"])
def test_a_key_that_is_not_in_the_state_is_a_404_with_no_billed_call(api: Api, key: str) -> None:
    for call in (
        lambda hw: hw.states.choices("fs_1", key, face="@cook"),
        lambda hw: hw.states.rank("fs_1", key, face="@cook"),
    ):
        f = AlwaysAnd()
        hw = api.client([f], max_retries=0)
        e = _raised(lambda: call(hw))
        assert e.status == 404
        assert f.model() == [] and e.spent.calls == 0


# ---- the names a loop writes (#2404) ---------------------------------------------------------


@pytest.mark.parametrize("origin", ["human", "authority"])
def test_a_fact_has_no_alternatives_refused_in_the_new_words_before_any_billed_call(api: Api, origin: str) -> None:
    from headwaters_ai import HeadwatersError

    hw = api.client([json_reply({"data": [_p("the team", origin=origin)]})])
    with pytest.raises(HeadwatersError) as ei:
        run(hw.states.choices("fs_1", "the team", face="@cook"))
    assert ei.value.status == 422
    assert '"the team" is a fact, stated by an authority: it has no alternatives' in str(ei.value)
    assert [x.path for x in api.sent] == ["/v1/states/fs_1/items"]
