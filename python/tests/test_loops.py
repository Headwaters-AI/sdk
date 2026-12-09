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
    assert s[1].body == {"model": "@home-cook:maestro-1/jev-latest", "questions": [{"type": "choice", "name": "rank", "instructions": 'Which candidate for "the menu" should be tried first?',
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


def test_refine_of_a_test_is_refused_before_any_billed_call(api: Api) -> None:
    from headwaters_ai import HeadwatersError

    hw = api.client([json_reply({"data": [_p("t", role="test")]})])
    with pytest.raises(HeadwatersError) as ei:
        run(hw.states.refine("fs_1", "t", face="@cook"))
    assert ei.value.status == 422
    assert [x.path for x in api.sent] == ["/v1/states/fs_1/items"]


def test_refine_asks_what_the_premise_needs_then_writes_one_test(api: Api) -> None:
    goal = _p("dinner works", role="goal", value="A dinner for six")
    menu = _p("the menu")
    probs = [{"value": "one test settles it", "probability": 0.8}, {"value": "split it into conditions", "probability": 0.2}]
    hw = api.client(
        [
            json_reply({"data": [goal, menu]}),
            json_reply({"answers": [{"type": "choice", "name": "kind", "choice": "one test settles it", "probabilities": probs}], "usage": {"input_tokens": 1, "output_tokens": 1},
                        "causal_state": {"written": ["dec_1"]}}),
            json_reply({"choices": [{"name": "fits", "description": "Passes only if: the menu feeds six. Reads: the menu."}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply({"object": "state.reply", "text": "added"}),
            json_reply({"object": "state.reply", "text": "edited"}),
        ]
    )
    r = run(hw.states.refine("fs_1", "dinner works", face="@cook"))
    s = api.sent
    assert s[1].path == "/v1/decisions" and s[1].body["questions"][0]["name"] == "kind"
    assert s[1].body["causal_state"] == {"id": "fs_1", "keys": ["dinner works"]} and s[1].body["depends_on"] == ["dinner works"]
    assert "input" not in s[1].body
    assert s[2].body["causal_state"] == {"id": "fs_1", "keys": ["dinner works"]}
    assert s[2].body["instructions"].startswith('Before anything is done, "dinner works" has to be settled by one test')
    assert s[3].path == "/v1/states/fs_1/items"
    assert s[3].body == {"type": "premise", "key": "the menu feeds six", "value": "the menu feeds six. Reads: the menu.", "description": "the test of dinner works", "kind": "test", "and": "dinner works", "reads": ["the menu"]}
    assert s[4].method == "PATCH" and s[4].body == {"refinement": "complete", "refined_by": "refine"}
    assert len(s) == 5
    assert r.result[1] == 'It reads "the menu".'
    assert r.steps[0] == '"dinner works" needs one test (p 0.8).'
    assert r.calls == 2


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
    """A state server in memory (the items API) whose decision model always says "needs AND"
    and passes every condition, and whose face proposes ``fan`` new conditions to every
    question: a tree that never ends. Each model call reports 100 input and 10 output tokens."""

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
                    answers.append({"name": q["name"], "type": "choice", "probabilities": [
                        {"value": "split it into conditions", "probability": 0.91},
                        {"value": "pin it to one meaning", "probability": 0.03},
                        {"value": "one test settles it", "probability": 0.03},
                        {"value": "ask the human", "probability": 0.03},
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


def test_a_recursive_refine_with_no_depth_limit_stops_at_200_model_calls_and_says_what_it_spent(api: Api) -> None:
    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook", recursive=True, depth=None))
    assert e.code == "budget_exceeded"
    assert len(f.model()) == DEFAULT_MAX_CALLS
    assert e.spent.calls == DEFAULT_MAX_CALLS
    assert e.spent.usage == {"input_tokens": 100 * DEFAULT_MAX_CALLS, "output_tokens": 10 * DEFAULT_MAX_CALLS}
    assert e.spent.tree.refined[0] == GOAL
    assert e.spent.steps


def test_max_calls_and_max_tokens_are_the_callers_and_are_checked_before_each_call(api: Api) -> None:
    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook", recursive=True, max_calls=7))
    assert len(f.model()) == 7 and e.spent.calls == 7

    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook", max_tokens=500))
    assert e.code == "budget_exceeded"
    # 110 tokens a call: the fifth reaches 550, so a sixth is never sent
    assert len(f.model()) == 5
    assert e.spent.usage == {"input_tokens": 500, "output_tokens": 50}

    f = AlwaysAnd()
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.choices("fs_1", GOAL, face="@cook", max_calls=0))
    assert f.model() == [] and e.spent.calls == 0

    with pytest.raises(ValueError):
        run(hw.states.rank("fs_1", GOAL, face="@cook", max_calls=-1))


def test_a_refusal_from_the_server_part_way_carries_what_was_spent_too(api: Api) -> None:
    f = AlwaysAnd(on_model_call=lambda n: json_reply({"detail": "Not enough credit"}, 402) if n == 4 else None)
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook"))
    assert e.status == 402
    assert e.spent.calls == 3
    assert e.spent.usage["input_tokens"] == 300


def test_the_request_options_go_on_every_request_the_loop_sends(api: Api) -> None:
    f = AlwaysAnd(fan=1)
    hw = api.client([f], max_retries=0)
    _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook", max_calls=3, options={"headers": {"X-Trace": "t1"}}))
    assert f.sent and all(s.headers.get("x-trace") == "t1" for s in f.sent)


def test_one_and_step_sends_the_cli_loops_requests_in_its_order(api: Api) -> None:
    f = AlwaysAnd(fan=1)
    hw = api.client([f], max_retries=0)
    run(hw.states.refine("fs_1", GOAL, face="@cook"))

    def at(x: Sent) -> str:
        q = "&".join(f"{k}={v}" for k, vs in x.query.items() for v in (vs if isinstance(vs, list) else [vs]))
        return f"{x.method} {x.path}" + (f"?{q}" if q else "")

    js = "GET /v1/states/fs_1/items?format=json&all=true"
    judge = ["GET /v1/states/fs_1?format=input&keys=the dinner is planned", "POST /v1/decisions", "POST /v1/states/fs_1/items"]

    def write(n: int) -> list[str]:
        return [js, f"GET /v1/states/fs_1/items?query=condition {n}: condition {n} is true.&format=json", "POST /v1/states/fs_1/items"]

    assert [at(x) for x in f.sent] == [
        js, "POST /v1/decisions",
        "POST /v1/choices", *judge, *write(1),
        "POST /v1/choices", *judge, *write(2),
        "POST /v1/choices", *judge, *write(3),
        "POST /v1/choices", *judge, *write(4),
        js, "PATCH /v1/states/fs_1/items/the dinner is planned",
        "POST /v1/decisions", "POST /v1/decisions", "POST /v1/decisions", "POST /v1/decisions",
    ]
    model = f.model()
    for x in model:
        assert "state" not in x.body
    assert model[0].body["causal_state"] == {"id": "fs_1", "keys": [GOAL]} and model[0].body["depends_on"] == [GOAL]
    assert model[1].body["causal_state"] == {"id": "fs_1", "keys": [GOAL]}
    assert model[-1].body["causal_state"] == {"id": "fs_1", "keys": ["condition 4"]} and model[-1].body["depends_on"] == ["condition 4"]
    judges = [x for x in model if x.path == "/v1/decisions" and all(q["type"] == "predicate" for q in x.body["questions"])]
    assert len(judges) == 4
    for x in judges:
        assert x.body["input"] == f"the state at {GOAL}" and "causal_state" not in x.body and x.body["model"] == "@cook:maestro-1/clef"
    recorded = [x for x in f.sent if x.method == "POST" and x.path.endswith("/items") and x.body["items"][0]["type"] == "decision"]
    assert len(recorded) == 4
    for x in recorded:
        for it in x.body["items"]:
            assert it["gate"] is True and it["depends_on"] == [GOAL] and it["model"] == "@cook:maestro-1/clef"


def test_a_refused_write_back_of_a_judge_keeps_what_was_paid_for_and_the_loop_goes_on(api: Api) -> None:
    f = AlwaysAnd(fan=1)
    failed: list[bool] = []

    def answer(s: Sent) -> httpx.Response:
        if not failed and s.method == "POST" and s.path.endswith("/items") and (s.body.get("items") or [{}])[0].get("type") == "decision":
            failed.append(True)
            f.sent.append(s)
            return json_reply({"detail": "model is too long"}, 422)
        return f(s)

    hw = api.client([answer], max_retries=0)
    r = run(hw.states.refine("fs_1", GOAL, face="@cook"))
    assert any("The decision could not be recorded in the state (422: model is too long)." in line for line in r.steps)
    assert f.P[GOAL]["children"]


def _rewritten() -> list[dict[str, Any]]:
    return [
        _premise(GOAL, value="A dinner for eight", role="goal", op="and", children=["the guests"], refinement="incomplete"),
        _premise("the guests", value="Six, one vegan"),
    ]


@pytest.mark.parametrize("probability", [None, _NO_P, "high", 1.5])
def test_a_decision_with_no_p_is_no_answer_the_recheck_cuts_nothing_and_sends_no_delete(api: Api, probability: Any) -> None:
    f = AlwaysAnd(premises=_rewritten(), probability=probability)
    hw = api.client([f], max_retries=0)
    e = _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook"))
    assert e.status == 503
    assert [s for s in f.sent if s.method == "DELETE"] == []
    assert "the guests" in f.P
    assert e.spent.calls == 1


def test_a_p_of_0_is_an_answer_and_the_sub_goal_it_no_longer_needs_is_cut(api: Api) -> None:
    f = AlwaysAnd(premises=_rewritten(), probability=0)
    hw = api.client([f], max_retries=0)
    try:
        run(hw.states.refine("fs_1", GOAL, face="@cook"))
    except HeadwatersError:
        pass
    deletes = [s for s in f.sent if s.method == "DELETE"]
    assert len(deletes) == 1
    assert deletes[0].url.raw_path.decode() == "/v1/states/fs_1/items/the%20guests"


def test_a_sub_goal_with_the_humans_words_about_it_is_never_cut(api: Api) -> None:
    said = {"type": "message", "role": "user", "author": "human", "about": ["the guests"], "content": [{"type": "input_text", "text": "six of us"}]}
    f = AlwaysAnd(premises=_rewritten(), probability=0, messages=[said])
    hw = api.client([f], max_retries=0)
    try:
        run(hw.states.refine("fs_1", GOAL, face="@cook"))
    except HeadwatersError:
        pass
    assert [s for s in f.sent if s.method == "DELETE"] == []


def test_the_recheck_asks_with_the_text_a_model_reads_and_records_it_with_gate(api: Api) -> None:
    f = AlwaysAnd(premises=_rewritten(), probability=0.9)
    hw = api.client([f], max_retries=0)
    try:
        run(hw.states.refine("fs_1", GOAL, face="@cook", max_calls=1))
    except HeadwatersError:
        pass
    read = next(s for s in f.sent if s.method == "GET" and s.path == "/v1/states/fs_1")
    assert read.query == {"format": "input", "keys": [GOAL, "the guests"]}
    dec = next(s for s in f.sent if s.path == "/v1/decisions")
    assert "causal_state" not in dec.body and "depends_on" not in dec.body
    assert dec.body["input"] == f"the state at {GOAL}, the guests"
    back = next(s for s in f.sent if s.method == "POST" and s.path.endswith("/items"))
    first = back.body["items"][0]
    assert first["type"] == "decision" and first["options"] == ["true", "false"] and first["chosen"] == "true" and first["gate"] is True
    assert first["depends_on"] == [GOAL, "the guests"] and first["model"] == "@cook:maestro-1/jev-latest"


@pytest.mark.parametrize("key", ["constructor", "__class__", "get"])
def test_a_key_that_is_not_in_the_state_is_a_404_with_no_billed_call(api: Api, key: str) -> None:
    for call in (
        lambda hw: hw.states.refine("fs_1", key, face="@cook"),
        lambda hw: hw.states.refine("fs_1", key, face="@cook", recursive=True),
        lambda hw: hw.states.choices("fs_1", key, face="@cook"),
    ):
        f = AlwaysAnd()
        hw = api.client([f], max_retries=0)
        e = _raised(lambda: call(hw))
        assert e.status == 404
        assert f.model() == [] and e.spent.calls == 0


# ---- the names a loop writes (#2404) ---------------------------------------------------------


def test_a_premise_only_an_authority_can_settle_awaits_an_authority_by_author(api: Api) -> None:
    venue = _p("the venue", value="A venue for 40")
    probs = [{"value": "ask the human", "probability": 0.8}, {"value": "split it into conditions", "probability": 0.2}]
    hw = api.client(
        [
            json_reply({"data": [venue]}),
            json_reply({"answers": [{"type": "choice", "name": "kind", "choice": "ask the human", "probabilities": probs}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply({"choices": [{"name": "Ask", "description": 'Ask the human: "Is it step-free?", because only they know.'}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply({"object": "state.reply", "text": "edited"}),
            json_reply({"object": "state.reply", "text": "added"}),
        ]
    )
    r = run(hw.states.refine("fs_1", "the venue", face="@cook", as_="lead"))
    s = api.sent
    assert s[3].method == "PATCH" and s[3].body == {"await": "authority", "author": "lead"}
    assert s[4].body == {"type": "message", "role": "assistant", "content": "Is it step-free?", "about": ["the venue"], "author": "lead"}
    assert r.result == ['Only an authority can settle "the venue": it awaits their answer to: Is it step-free?']
    assert r.steps[0] == '"the venue" needs an authority (p 0.8).'
    assert not any("as" in (x.body or {}) for x in s if isinstance(x.body, dict))


@pytest.mark.parametrize("origin", ["human", "authority"])
def test_a_fact_is_refused_in_the_new_words_before_any_billed_call(api: Api, origin: str) -> None:
    from headwaters_ai import HeadwatersError

    hw = api.client([json_reply({"data": [_p("the team", origin=origin)]})])
    with pytest.raises(HeadwatersError) as ei:
        run(hw.states.refine("fs_1", "the team", face="@cook"))
    assert ei.value.status == 422
    assert '"the team" is a fact, stated by an authority: nothing refines it' in str(ei.value)
    assert [x.path for x in api.sent] == ["/v1/states/fs_1/items"]
