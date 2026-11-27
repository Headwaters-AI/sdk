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
