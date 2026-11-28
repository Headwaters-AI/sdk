"""wait_until_done, and the state loops' requests. Sync and async both."""

from __future__ import annotations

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


def test_rank_weighs_the_premise_on_decisions(api: Api) -> None:
    hw = api.client([json_reply({"weigh": {"written": True, "edges": [{"id": "a", "p": 0.7}, {"id": "b", "p": 0.3}]}, "usage": {"input_tokens": 10, "output_tokens": 2}})])
    r = run(hw.states.rank("fs_1", "the menu", face="home-cook"))
    assert api.sent[0].method == "POST"
    assert api.sent[0].path == "/v1/decisions"
    assert api.sent[0].body == {"model": "@home-cook:maestro-1/jev-latest", "conversation": "fs_1", "weigh": {"premise": "the menu", "kind": "or"}}
    assert r.result[0] == 'Ranked: "a" (p 0.7), "b" (p 0.3).'
    assert r.calls == 1


def test_choices_reads_the_proof_as_json_then_asks_the_face_with_the_premise(api: Api) -> None:
    premise = {"key": "the menu", "role": None, "origin": "agent", "op": None, "children": [], "on": []}
    hw = api.client(
        [
            json_reply({"premises": [premise]}),
            json_reply({"choices": [{"name": "pasta", "description": "Pasta primavera."}], "usage": {"input_tokens": 5, "output_tokens": 5}}),
            json_reply({"premises": [premise]}),
            json_reply({"matches": []}),
            json_reply({"new": ["pasta"], "matched": []}),
            json_reply({"object": "state.reply", "text": "ok"}),
        ]
    )
    r = run(hw.states.choices("fs_1", "the menu", face="@cook", question="What to cook?"))
    s = api.sent
    assert s[0].path == "/v1/states/fs_1/proof" and s[0].query == {"format": "json", "all": "true"}
    assert {k: s[1].body[k] for k in ("model", "state_id", "premise")} == {"model": "@cook:maestro-1", "state_id": "fs_1", "premise": "the menu"}
    assert s[1].body["instructions"].startswith("What to cook?\n")
    assert s[4].body == {"state_id": "fs_1", "into": "the menu", "kind": "or", "options": [{"name": "pasta", "description": "Pasta primavera."}]}
    assert s[5].method == "PATCH"
    assert s[5].body == {"key": "the menu", "refinement": "complete", "refined_by": "choices"}
    assert r.result[-1] == 'Wrote 1 candidate(s) under "the menu": "pasta".'


def test_refine_of_a_test_is_refused_before_any_billed_call(api: Api) -> None:
    from headwaters_ai import HeadwatersError

    hw = api.client([json_reply({"premises": [{"key": "t", "role": "test", "children": [], "on": []}]})])
    with pytest.raises(HeadwatersError) as ei:
        run(hw.states.refine("fs_1", "t", face="@cook"))
    assert ei.value.status == 422
    assert [x.path for x in api.sent] == ["/v1/states/fs_1/proof"]


def test_refine_asks_what_the_premise_needs_then_writes_one_test(api: Api) -> None:
    goal = {"key": "dinner works", "role": "goal", "origin": "agent", "op": None, "children": [], "on": [], "value": "A dinner for six"}
    menu = {"key": "the menu", "role": None, "origin": "agent", "op": None, "children": [], "on": []}
    probs = [{"value": "one test settles it", "probability": 0.8}, {"value": "split it into conditions", "probability": 0.2}]
    hw = api.client(
        [
            json_reply({"premises": [goal, menu]}),
            json_reply({"answers": [{"type": "choice", "name": "kind", "probabilities": probs}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply({"choices": [{"name": "fits", "description": "Passes only if: the menu feeds six. Reads: the menu."}], "usage": {"input_tokens": 1, "output_tokens": 1}}),
            json_reply({"object": "state.reply", "text": "added"}),
            json_reply({"object": "state.reply", "text": "edited"}),
        ]
    )
    r = run(hw.states.refine("fs_1", "dinner works", face="@cook"))
    s = api.sent
    assert s[1].path == "/v1/decisions" and s[1].body["questions"][0]["name"] == "kind"
    assert s[1].body["depends_on"] == ["dinner works"]
    assert s[2].body["instructions"].startswith('Before anything is done, "dinner works" has to be settled by one test')
    assert s[3].body == {"key": "the menu feeds six", "value": "the menu feeds six. Reads: the menu.", "description": "the test of dinner works", "role": "test", "and": "dinner works", "on": ["the menu"]}
    assert s[4].body == {"key": "dinner works", "refinement": "complete", "refined_by": "refine"}
    assert r.result[1] == 'It reads "the menu".'
    assert r.steps[0] == '"dinner works" needs one test (p 0.8).'
    assert r.calls == 2


# ---- what a state loop may spend -------------------------------------------------------------

from typing import Any, Callable, Optional  # noqa: E402

import httpx  # noqa: E402

from headwaters_ai import DEFAULT_MAX_CALLS, HeadwatersError  # noqa: E402

from .conftest import Sent  # noqa: E402

GOAL = "the dinner is planned"
_NO_P: Any = object()


def _premise(key: str, **more: Any) -> dict[str, Any]:
    p: dict[str, Any] = {
        "key": key, "number": None, "value": key, "role": None, "origin": "agent", "status": "open", "truth": "unknown",
        "op": None, "children": [], "on": [], "refinement": None, "await": None, "messages": [],
    }
    p.update(more)
    return p


class AlwaysAnd:
    """A state server in memory whose decision model always says "needs AND" and passes every
    condition, and whose face proposes ``fan`` new conditions to every question: a tree that
    never ends. Each model call reports 100 input and 10 output tokens."""

    def __init__(
        self,
        fan: int = 8,
        premises: Optional[list[dict[str, Any]]] = None,
        probability: Any = 0.9,
        on_model_call: Optional[Callable[[int], Optional[httpx.Response]]] = None,
    ) -> None:
        self.fan = fan
        self.P = {p["key"]: p for p in (premises or [_premise(GOAL, role="goal")])}
        self.probability = probability
        self.on_model_call = on_model_call
        self.n = 0
        self.model_calls = 0
        self.sent: list[Sent] = []

    def model(self) -> list[Sent]:
        return [s for s in self.sent if isinstance(s.body, dict) and "model" in s.body]

    def __call__(self, s: Sent) -> httpx.Response:
        self.sent.append(s)
        body: dict[str, Any] = s.body if isinstance(s.body, dict) else {}
        usage = {"input_tokens": 100, "output_tokens": 10}
        if "model" in body:
            self.model_calls += 1
            if self.on_model_call is not None:
                r = self.on_model_call(self.model_calls)
                if r is not None:
                    return r
        if s.method == "GET" and s.path.endswith("/proof"):
            return json_reply({"matches": []} if "query" in s.query else {"premises": list(self.P.values())})
        if s.method == "GET":
            return json_reply({"matches": []})
        if s.path == "/v1/choices":
            if "into" in body:
                into = self.P[body["into"]]
                into["op"] = body["kind"]
                made = []
                for o in body["options"]:
                    self.P[o["name"]] = _premise(o["name"], value=o["description"])
                    into["children"].append(o["name"])
                    made.append(o["name"])
                return json_reply({"new": made, "matched": []})
            choices = []
            for _ in range(self.fan):
                self.n += 1
                choices.append({"name": f"condition {self.n}", "description": f"It holds only if: condition {self.n} is true."})
            return json_reply({"choices": choices, "question": "Which?", "usage": usage})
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
            return json_reply({"answers": answers, "usage": usage})
        if s.method == "PATCH":
            p = self.P.get(body.get("key", ""))
            if p is not None and isinstance(body.get("refinement"), str):
                p["refinement"] = body["refinement"]
        if s.method == "DELETE":
            self.P.pop(str(s.query.get("key")), None)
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


def test_what_a_new_sub_goal_needs_is_decided_once_not_again_when_the_tree_refines_it(api: Api) -> None:
    f = AlwaysAnd(fan=2)
    hw = api.client([f], max_retries=0)
    _raised(lambda: hw.states.refine("fs_1", GOAL, face="@cook", recursive=True, max_calls=150))
    asked: dict[str, int] = {}
    for s in f.model():
        for q in s.body.get("questions") or []:
            if q["name"] == "kind":
                asked[q["instructions"]] = asked.get(q["instructions"], 0) + 1
    assert len(asked) > 3
    assert set(asked.values()) == {1}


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
    assert len([s for s in f.sent if s.method == "DELETE"]) == 1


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
