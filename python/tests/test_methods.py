"""Each method's request: its method, path, query and body. What is SENT is the
contract here, and the reply is only what lets the method finish. Every case runs
on the sync client and on the async one."""

from __future__ import annotations

from typing import Any, Callable, Optional

import pytest

from headwaters_ai import Headwaters
from headwaters_ai.types import ChoiceOption, FaceCreateParams

from .conftest import KEY, Api, collect, json_reply, run

REPLY = {"object": "state.reply", "text": "ok", "result": "ok"}
S = "fs_abc"
NO_BODY = object()


class Case:
    def __init__(
        self,
        name: str,
        call: Callable[[Any], Any],
        method: str,
        path: str,
        query: Optional[dict[str, Any]] = None,
        body: Any = NO_BODY,
        reply: Any = None,
        no_body: bool = False,
    ) -> None:
        self.name, self.call, self.method, self.path = name, call, method, path
        self.query, self.body, self.reply, self.no_body = query, body, reply, no_body


CASES = [
    # ---- states
    Case("states.create", lambda hw: hw.states.create(), "POST", "/v1/states", body={}, reply={"id": S}),
    Case("states.create with name", lambda hw: hw.states.create(name="Dinner", description="For six"), "POST", "/v1/states", body={"name": "Dinner", "description": "For six"}, reply={"id": S}),
    Case("states.update", lambda hw: hw.states.update(S, name="Lease", description=""), "PATCH", f"/v1/states/{S}", body={"name": "Lease", "description": ""}, reply={"id": S}),
    Case("states.list", lambda hw: hw.states.list().page(), "GET", "/v1/states", query={}, reply={"data": [], "has_more": False}),
    Case("states.list search", lambda hw: hw.states.list(q="dinner friday", limit=20).page(), "GET", "/v1/states", query={"q": "dinner friday", "limit": "20"}, reply={"data": [], "has_more": False}),
    Case("states.get", lambda hw: hw.states.get(S), "GET", f"/v1/states/{S}", reply={"id": S}),
    Case("states.delete", lambda hw: hw.states.delete(S), "DELETE", f"/v1/states/{S}", no_body=True),
    Case("states.synopsis", lambda hw: hw.states.synopsis(S, since="itm_1"), "GET", f"/v1/states/{S}/synopsis", query={"since": "itm_1"}),
    Case("states.history", lambda hw: hw.states.history(S).page(), "GET", f"/v1/states/{S}/history", query={"order": "asc", "limit": "100"}, reply={"data": [], "has_more": False}),
    Case("states.history desc", lambda hw: hw.states.history(S, order="desc", limit=5).page(), "GET", f"/v1/states/{S}/history", query={"order": "desc", "limit": "5"}, reply={"data": [], "has_more": False}),
    Case("states.fork", lambda hw: hw.states.fork(S, at="itm_9", name="copy"), "POST", f"/v1/states/{S}/fork", body={"at": "itm_9", "name": "copy"}, reply={"id": "fs_2"}),
    Case("states.claim", lambda hw: hw.states.claim(S, key="goal", agent="ada", ttl_seconds=60), "POST", f"/v1/states/{S}/claim", body={"key": "goal", "agent": "ada", "ttl_seconds": 60}, reply=REPLY),
    Case("states.release", lambda hw: hw.states.release(S, key="goal"), "POST", f"/v1/states/{S}/release", body={"key": "goal"}, reply=REPLY),
    Case("states.release_all", lambda hw: hw.states.release_all(S, agent="ada"), "POST", f"/v1/states/{S}/release-all", body={"agent": "ada"}, reply=REPLY),
    Case("states.release_all, the header names the agent", lambda hw: hw.states.release_all(S), "POST", f"/v1/states/{S}/release-all", body={}, reply=REPLY),
    Case("items.add a premise", lambda hw: hw.states.items.add(S, {"key": "renewals broke", "value": "after the move", "or": "goal", "on": None}), "POST", f"/v1/states/{S}/items", body={"key": "renewals broke", "value": "after the move", "or": "goal"}, reply=REPLY),
    Case(
        "items.add a weighted premise",
        lambda hw: hw.states.items.add(S, {"type": "premise", "key": "fish", "value": "grilled", "or": "the menu", "p": 0.6, "decision": "dec_1", "why": "they like fish", "on": ["budget", {"key": "opt_2", "p": 0.4}], "touches": ["kitchen"]}),
        "POST",
        f"/v1/states/{S}/items",
        body={"type": "premise", "key": "fish", "value": "grilled", "or": "the menu", "p": 0.6, "decision": "dec_1", "why": "they like fish", "on": ["budget", {"key": "opt_2", "p": 0.4}], "touches": ["kitchen"]},
        reply=REPLY,
    ),
    Case("items.add a message", lambda hw: hw.states.items.add(S, {"type": "message", "role": "assistant", "content": "check the processor", "about": "goal"}), "POST", f"/v1/states/{S}/items", body={"type": "message", "role": "assistant", "content": "check the processor", "about": "goal"}, reply=REPLY),
    Case(
        "items.add a batch: a decision and a choices record",
        lambda hw: hw.states.items.add(S, [
            {"type": "decision", "question": "Which first?", "options": ["logs", "ask"], "chosen": "logs", "p": {"logs": 0.8, "ask": 0.2}, "depends_on": ["goal"]},
            {"type": "choices", "question": "What to check?", "options": [{"name": "logs", "description": "read the logs"}, "ask support"], "about": "goal"},
        ]),
        "POST",
        f"/v1/states/{S}/items",
        body={"items": [
            {"type": "decision", "question": "Which first?", "options": ["logs", "ask"], "chosen": "logs", "p": {"logs": 0.8, "ask": 0.2}, "depends_on": ["goal"]},
            {"type": "choices", "question": "What to check?", "options": [{"name": "logs", "description": "read the logs"}, "ask support"], "about": "goal"},
        ]},
        reply=REPLY,
    ),
    Case("items.edit, the key in the path", lambda hw: hw.states.items.edit(S, "a/b c", {"status": "verified", "evidence": "logs"}), "PATCH", f"/v1/states/{S}/items/a/b c", body={"status": "verified", "evidence": "logs"}, reply=REPLY),
    Case("items.edit sends None as null", lambda hw: hw.states.items.edit(S, "goal", {"role": None, "origin": "human", "touches": None, "p": 0.5}), "PATCH", f"/v1/states/{S}/items/goal", body={"role": None, "origin": "human", "touches": None, "p": 0.5}, reply=REPLY),
    Case("items.delete", lambda hw: hw.states.items.delete(S, "old key", as_="ada"), "DELETE", f"/v1/states/{S}/items/old key", query={"as": "ada"}, no_body=True, reply=REPLY),
    Case("items.get", lambda hw: hw.states.items.get(S), "GET", f"/v1/states/{S}/items", query={}),
    Case("items.get a branch as json", lambda hw: hw.states.items.get(S, key="goal", depth=2, format="json", all=True), "GET", f"/v1/states/{S}/items", query={"format": "json", "key": "goal", "depth": "2", "all": "true"}),
    Case("items.get a search", lambda hw: hw.states.items.get(S, query="renewals", up=True, key="goal"), "GET", f"/v1/states/{S}/items", query={"key": "goal", "up": "true", "query": "renewals"}),
    Case("items.context", lambda hw: hw.states.items.context(S, key="goal", depth=1), "GET", f"/v1/states/{S}/items", query={"format": "context", "key": "goal", "depth": "1"}, reply={"text": "t"}),
    Case("items.text", lambda hw: hw.states.items.text(S, key="goal", up=True), "GET", f"/v1/states/{S}/items", query={"format": "text", "key": "goal", "up": "true"}, reply={"text": "t"}),
    # ---- maestro
    Case("maestro.choices stateless", lambda hw: hw.maestro.choices(face="alice", state="A dinner for six", max_choices=3, fast=True), "POST", "/v1/choices", body={"model": "@alice:maestro-1-fast/choices", "state": "A dinner for six", "max_choices": 3}),
    Case("maestro.choices full model", lambda hw: hw.maestro.choices(face="@alice:maestro-1/choices", state="x"), "POST", "/v1/choices", body={"model": "@alice:maestro-1/choices", "state": "x"}),
    Case(
        "maestro.decide stateless",
        lambda hw: hw.maestro.decide(face="@alice", decoder="clef", input="A grant due in an hour", questions=[{"type": "predicate", "name": "signs", "instructions": "Does the speaker sign?"}]),
        "POST",
        "/v1/decisions",
        body={"model": "@alice:maestro-1/clef", "input": "A grant due in an hour", "questions": [{"type": "predicate", "name": "signs", "instructions": "Does the speaker sign?"}]},
    ),
    # ---- chat
    Case(
        "chat.completions.create passes Headwaters-only fields",
        lambda hw: hw.chat.completions.create(model="@seed~editor:maestro-1/chat", messages=[{"role": "user", "content": "hi"}], profile_placement="suffix"),
        "POST",
        "/v1/chat/completions",
        body={"model": "@seed~editor:maestro-1/chat", "messages": [{"role": "user", "content": "hi"}], "profile_placement": "suffix"},
        reply={"id": "c", "object": "chat.completion", "model": "m", "choices": []},
    ),
    Case("responses.create", lambda hw: hw.responses.create(model="@a:maestro-1/m", input="hi"), "POST", "/v1/responses", body={"model": "@a:maestro-1/m", "input": "hi"}, reply={"object": "response", "output": []}),
    Case("messages.create", lambda hw: hw.messages.create(model="@a:maestro-1/m", max_tokens=10, messages=[{"role": "user", "content": "hi"}]), "POST", "/v1/messages", body={"model": "@a:maestro-1/m", "max_tokens": 10, "messages": [{"role": "user", "content": "hi"}]}, reply={"type": "message", "content": []}),
    # ---- faces
    Case("faces.list", lambda hw: hw.faces.list(for_="pricing a SaaS plan", include=["tags", "stats"], limit=5).page(), "GET", "/v1/faces", query={"for": "pricing a SaaS plan", "include": ["tags", "stats"], "limit": "5"}, reply={"data": []}),
    Case("faces.get", lambda hw: hw.faces.get("editor", owner="seed"), "GET", "/v1/faces/editor", query={"owner": "seed"}),
    Case("faces.create", lambda hw: hw.faces.create({"name": "Ada", "alias": "ada"}), "POST", "/v1/faces", body={"name": "Ada", "alias": "ada"}),
    Case("faces.create with the model", lambda hw: hw.faces.create(FaceCreateParams(name="Ada", alias="ada")), "POST", "/v1/faces", body={"name": "Ada", "alias": "ada"}),
    Case("faces.edit", lambda hw: hw.faces.edit("ada", {"description": "x"}), "PATCH", "/v1/faces/ada", body={"description": "x"}),
    Case("faces.delete", lambda hw: hw.faces.delete("ada"), "DELETE", "/v1/faces/ada", no_body=True),
    Case("faces.share", lambda hw: hw.faces.share("ada", ["bob"]), "PATCH", "/v1/faces/ada/share", body={"shared_with": ["bob"]}),
    Case("faces.publish", lambda hw: hw.faces.publish("ada", False), "PATCH", "/v1/faces/ada/publish", body={"published": False}),
    Case("faces.lock", lambda hw: hw.faces.lock("ada"), "PATCH", "/v1/faces/ada/lock", body={"read_only": True}),
    Case("faces.neighbors", lambda hw: hw.faces.neighbors("ada", k=3, scope="published"), "GET", "/v1/faces/ada/neighbors", query={"k": "3", "scope": "published"}),
    Case("faces.stats", lambda hw: hw.faces.stats(), "GET", "/v1/faces/stats"),
    Case("faces.diff", lambda hw: hw.faces.diff(["ada", "bob"]), "GET", "/v1/faces/diff", query={"faces": "ada,bob"}),
    # ---- compile
    Case("documents.create", lambda hw: hw.compile.documents.create({"alias": "ada", "content": "text", "label": "one"}), "POST", "/v1/compile/documents", body={"alias": "ada", "content": "text", "label": "one"}),
    Case("documents.list", lambda hw: hw.compile.documents.list(alias="ada"), "GET", "/v1/compile/documents", query={"alias": "ada"}, reply=[]),
    Case("documents.get", lambda hw: hw.compile.documents.get("doc_1"), "GET", "/v1/compile/documents/doc_1", query={}),
    Case("documents.status", lambda hw: hw.compile.documents.status("doc_1"), "GET", "/v1/compile/documents/doc_1", query={"status_only": "true"}),
    Case("documents.statuses", lambda hw: hw.compile.documents.statuses(alias="ada"), "GET", "/v1/compile/documents/status", query={"alias": "ada"}, reply=[]),
    Case("documents.edit", lambda hw: hw.compile.documents.edit("doc_1", {"label": "two"}), "PATCH", "/v1/compile/documents/doc_1", body={"label": "two"}),
    Case("documents.delete", lambda hw: hw.compile.documents.delete("doc_1"), "DELETE", "/v1/compile/documents/doc_1", no_body=True),
    Case("documents.make", lambda hw: hw.compile.documents.make("doc_1"), "POST", "/v1/compile/documents/doc_1/make", body={}),
    Case("documents.make rush", lambda hw: hw.compile.documents.make("doc_1", rush=True), "POST", "/v1/compile/documents/doc_1/make", body={"rush": True}),
    Case("documents.pause", lambda hw: hw.compile.documents.pause("doc_1"), "POST", "/v1/compile/documents/doc_1/pause", no_body=True),
    Case("documents.reset", lambda hw: hw.compile.documents.reset("doc_1"), "POST", "/v1/compile/documents/doc_1/reset", no_body=True),
    Case("threads.create", lambda hw: hw.compile.threads.create({"alias": "ada", "label": "interview"}), "POST", "/v1/compile/threads", body={"alias": "ada", "label": "interview"}),
    Case("threads.list", lambda hw: hw.compile.threads.list(alias="ada", include_uploads=True), "GET", "/v1/compile/threads", query={"alias": "ada", "include_uploads": "true"}, reply=[]),
    Case("threads.status", lambda hw: hw.compile.threads.status("th_1"), "GET", "/v1/compile/threads/th_1", query={"status_only": "true"}),
    Case("threads.message", lambda hw: hw.compile.threads.message("th_1", "hello"), "POST", "/v1/compile/threads/th_1/messages", body={"message": "hello"}),
    Case("threads.set_messages", lambda hw: hw.compile.threads.set_messages("th_1", [{"role": "user", "content": "hi"}]), "PATCH", "/v1/compile/threads/th_1/messages", body={"messages": [{"role": "user", "content": "hi"}]}),
    Case("threads.make", lambda hw: hw.compile.threads.make("th_1", rush=False), "POST", "/v1/compile/threads/th_1/make", body={"rush": False}),
    Case("threads.pause", lambda hw: hw.compile.threads.pause("th_1"), "POST", "/v1/compile/threads/th_1/pause", no_body=True),
    Case("threads.reset", lambda hw: hw.compile.threads.reset("th_1"), "POST", "/v1/compile/threads/th_1/reset", no_body=True),
    Case("threads.edit", lambda hw: hw.compile.threads.edit("th_1", {"label": "x"}), "PATCH", "/v1/compile/threads/th_1", body={"label": "x"}),
    Case("threads.delete", lambda hw: hw.compile.threads.delete("th_1"), "DELETE", "/v1/compile/threads/th_1", no_body=True),
    # ---- models, account, keys
    Case("models.list", lambda hw: hw.models.list(kind="decision"), "GET", "/v1/models", query={"kind": "decision"}, reply={"data": []}),
    Case("account.me", lambda hw: hw.account.me(), "GET", "/auth/me", reply={"success": True}),
    Case("account.state", lambda hw: hw.account.state(), "GET", "/v1/account/state"),
    Case("account.balance", lambda hw: hw.account.balance(), "GET", "/v1/billing/balance"),
    Case("account.usage by face", lambda hw: hw.account.usage(group_by="face", face="ada", face_id="f_1"), "GET", "/v1/billing/usage", query={"group_by": "face", "face": "ada", "face_id": "f_1"}),
    Case("account.usage", lambda hw: hw.account.usage(group_by="date", from_date="2026-11-01"), "GET", "/v1/billing/usage", query={"group_by": "date", "from_date": "2026-11-01"}),
    Case("keys.list", lambda hw: hw.keys.list(), "GET", "/v1/auth/api-keys", reply=[]),
    Case("keys.create", lambda hw: hw.keys.create({"name": "ci", "budget_usd": 5}), "POST", "/v1/auth/api-keys", body={"name": "ci", "budget_usd": 5}),
    Case("keys.edit", lambda hw: hw.keys.edit("key_1", {"name": "ci2"}), "PATCH", "/v1/auth/api-keys/key_1", body={"name": "ci2"}),
    Case("keys.revoke", lambda hw: hw.keys.revoke("key_1"), "DELETE", "/v1/auth/api-keys/key_1", no_body=True),
]


@pytest.mark.parametrize("case", CASES, ids=[c.name for c in CASES])
def test_what_each_method_sends(api: Api, case: Case) -> None:
    hw = api.client([json_reply(case.reply if case.reply is not None else {})])
    run(case.call(hw))
    assert len(api.sent) == 1
    s = api.sent[0]
    assert s.method == case.method
    assert f"{s.url.scheme}://{s.url.host}" == "https://api.headwaters.ai"
    assert s.path == case.path
    if case.query is not None:
        assert s.query == case.query
    if case.no_body:
        assert s.raw == b""
        assert "content-type" not in s.headers
    if case.body is not NO_BODY:
        assert s.body == case.body
        assert s.headers["content-type"] == "application/json"
    assert s.headers["authorization"] == f"Bearer {KEY}"


def test_create_with_a_goal_adds_the_goal_premise(api: Api) -> None:
    hw = api.client([json_reply({"id": S, "object": "state"}), json_reply(REPLY)])
    s = run(hw.states.create(goal="Find why churn jumped in October"))
    assert s.id == S
    assert s.goal is not None and s.goal.text == "ok"
    assert [f"{x.method} {x.path}" for x in api.sent] == ["POST /v1/states", f"POST /v1/states/{S}/items"]
    assert api.sent[0].body == {}
    assert api.sent[1].body == {"type": "premise", "key": "goal", "value": "Find why churn jumped in October", "role": "goal"}


def test_a_key_goes_in_the_path_encoded(api: Api) -> None:
    hw = api.client([json_reply(REPLY)])
    run(hw.states.items.edit(S, "a/b c", {"status": "verified"}))
    assert api.sent[0].url.raw_path.decode() == f"/v1/states/{S}/items/a%2Fb%20c"


def test_maestro_choices_in_a_state_sends_its_text_then_writes_the_options_back(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"object": "state.items", "text": "1 goal"}),
            json_reply({"choices": [{"name": "logs", "description": "read the logs"}]}),
            json_reply({"object": "state.reply", "items": [{"type": "choices", "id": "cho_1", "options": [{"id": "opt_1"}]}]}),
        ]
    )
    r = run(hw.maestro.choices(face="@seed~product-manager", state_id=S, question="What to check first?", as_="ada"))
    s = api.sent
    assert s[0].path == f"/v1/states/{S}/items" and s[0].query == {"format": "context"}
    assert s[1].body == {"model": "@seed~product-manager:maestro-1", "state": "1 goal", "instructions": "What to check first?"}
    assert s[2].body == {"type": "choices", "model": "@seed~product-manager:maestro-1", "options": [{"name": "logs", "description": "read the logs"}], "question": "What to check first?", "as": "ada"}
    assert r.choices_item == "cho_1" and r.choices[0].id == "opt_1"


def test_maestro_choices_for_a_premise_shows_the_path_down_and_writes_nothing(api: Api) -> None:
    hw = api.client([json_reply({"text": "1 goal"}), json_reply({"choices": [{"name": "x", "description": "y"}]})])
    run(hw.maestro.choices(face="@a", state_id=S, premise="goal"))
    assert len(api.sent) == 2
    assert api.sent[0].query == {"format": "context", "key": "goal", "up": "true"}


def test_maestro_decide_in_a_state_sends_its_text_and_writes_each_answer_back(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"text": "1 goal"}),
            json_reply({"model": "m", "answers": [{"name": "pick", "type": "choice", "choice": "logs", "probabilities": [{"value": "logs", "probability": 0.8}, {"value": "ask", "probability": 0.2}]}], "usage": {}}),
            json_reply({"object": "state.reply", "items": [{"type": "decision", "id": "dec_1"}]}),
        ]
    )
    r = run(
        hw.maestro.decide(
            face="@seed~senior-software-engineer",
            state_id=S,
            depends_on=["goal"],
            options=[{"name": "logs", "description": "read the logs"}, ChoiceOption(name="ask", description="ask support")],
        )
    )
    s = api.sent
    assert s[1].body == {
        "model": "@seed~senior-software-engineer:maestro-1/jev-latest",
        "input": "1 goal",
        "questions": [{"type": "choice", "name": "pick", "instructions": "Which of these would you pick?", "choices": [{"value": "logs", "description": "read the logs"}, {"value": "ask", "description": "ask support"}]}],
    }
    assert s[2].body == {"items": [{"type": "decision", "question": "Which of these would you pick?", "options": ["logs", "ask"], "chosen": "logs",
                                    "p": {"logs": 0.8, "ask": 0.2}, "model": "@seed~senior-software-engineer:maestro-1/jev-latest", "depends_on": ["goal"]}]}
    assert r.decision_items == ["dec_1"]


def test_maestro_decide_rank_writes_the_ranking_back_and_each_p(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"data": [{"type": "premise", "key": "menu", "op": "or", "candidates": ["a", "b"]}, {"type": "premise", "key": "a"}, {"type": "premise", "key": "b"}]}),
            json_reply({"text": "up"}),
            json_reply({"text": "branch"}),
            json_reply({"model": "m", "answers": [{"name": "rank", "type": "choice", "choice": "b", "probabilities": [{"value": "a", "probability": 0.4}, {"value": "b", "probability": 0.6}]}], "usage": {}}),
            json_reply({"items": [{"type": "decision", "id": "dec_7"}]}),
            json_reply(REPLY),
            json_reply(REPLY),
        ]
    )
    r = run(hw.maestro.decide(face="@alice", state_id=S, rank="menu"))
    s = api.sent
    assert s[3].body["input"] == "up\n\nbranch"
    assert [(x.method, x.path, x.body) for x in s[5:]] == [
        ("PATCH", f"/v1/states/{S}/items/a", {"p": 0.4, "decision": "dec_7"}),
        ("PATCH", f"/v1/states/{S}/items/b", {"p": 0.6, "decision": "dec_7"}),
    ]
    assert r.weigh is not None and r.weigh.weights == {"a": 0.4, "b": 0.6} and r.weigh.decision == "dec_7"


def test_history_pages_with_after_until_has_more_is_false(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"data": [{"id": "i1"}, {"id": "i2"}], "has_more": True, "last_id": "i2"}),
            json_reply({"data": [{"id": "i3"}], "has_more": False, "last_id": "i3"}),
        ]
    )
    assert [i.id for i in collect(hw.states.history(S))] == ["i1", "i2", "i3"]
    assert api.sent[1].query == {"order": "asc", "limit": "100", "after": "i2"}


def test_faces_list_pages_and_stops_on_a_repeated_cursor(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"data": [{"alias": "a"}], "has_more": True, "next_cursor": "c1"}),
            json_reply({"data": [{"alias": "b"}], "has_more": True, "next_cursor": "c2"}),
            json_reply({"data": [{"alias": "c"}], "has_more": True, "next_cursor": "c2"}),
        ]
    )
    faces = run(hw.faces.list(limit=1).all())
    assert [getattr(f, "alias", None) for f in faces] == ["a", "b", "c"]
    assert [s.query.get("cursor") for s in api.sent] == [None, "c1", "c2"]


def test_async_pager_is_awaitable_for_its_first_page(api: Api) -> None:
    if api.kind != "async":
        pytest.skip("awaiting is the async pager's")
    hw = api.client([json_reply({"data": [{"alias": "a"}], "has_more": False})])

    async def go() -> Any:
        return await hw.faces.list()

    page = run(go())
    assert len(page.data) == 1


def test_upload_sends_multipart_form_data_with_the_file(api: Api) -> None:
    hw = api.client([json_reply({"id": "d", "type": "document"})])
    run(hw.faces.upload("ada", b"hello", filename="a.txt", type="document"))
    s = api.last
    assert s.method == "POST"
    assert s.path == "/v1/faces/ada/upload"
    assert s.query == {"type": "document"}
    assert s.headers["content-type"].startswith("multipart/form-data; boundary=")
    assert b'name="file"; filename="a.txt"' in s.raw
    assert b"hello" in s.raw


def test_a_path_segment_is_encoded_and_a_dot_segment_refused(api: Api) -> None:
    hw = api.client([json_reply({})])
    run(hw.faces.get("a b/c"))
    assert api.sent[0].url.raw_path == b"/v1/faces/a%20b%2Fc"
    with pytest.raises(ValueError, match="not an id"):
        run(hw.faces.get(".."))
    assert len(api.sent) == 1


@pytest.mark.parametrize("base_url", ["https://api.headwaters.ai/v1", "https://api.headwaters.ai", "https://api.headwaters.ai/v1/"])
def test_base_url_with_or_without_v1_reaches_the_same_routes(api: Api, base_url: str) -> None:
    hw = api.client([json_reply({"success": True})], base_url=base_url)
    run(hw.account.me())
    assert str(api.last.url) == "https://api.headwaters.ai/auth/me"


def test_base_url_is_read_from_the_environment(api: Api, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HEADWATERS_BASE_URL", "https://staging.example.test/v1")
    hw = api.client([json_reply({"data": []})])
    run(hw.models.list())
    assert str(api.last.url) == "https://staging.example.test/v1/models"


def test_the_agent_goes_on_state_requests_only(api: Api) -> None:
    hw = api.client([json_reply(REPLY), json_reply({"data": []})], agent="ada-9")
    run(hw.states.items.add(S, {"key": "a", "value": 1}))
    run(hw.models.list())
    assert api.sent[0].headers["x-headwaters-agent"] == "ada-9"
    assert "x-headwaters-session" not in api.sent[0].headers
    assert "x-headwaters-agent" not in api.sent[1].headers


def test_release_all_defaults_to_the_client_agent(api: Api) -> None:
    hw = api.client([json_reply(REPLY)], agent="ada-9")
    run(hw.states.release_all(S))
    assert api.sent[0].body == {"agent": "ada-9"}


def test_default_headers_go_on_every_request_and_cannot_replace_the_key(api: Api) -> None:
    hw = api.client([json_reply({"data": []})], default_headers={"X-Trace": "t1", "authorization": "Bearer other"})
    run(hw.models.list(options={"headers": {"Authorization": "Bearer other2", "X-Extra": "e"}}))
    assert api.last.headers["x-trace"] == "t1"
    assert api.last.headers["x-extra"] == "e"
    assert api.last.headers.get_list("authorization") == [f"Bearer {KEY}"]


def test_model_strings() -> None:
    hw = Headwaters(api_key=KEY)
    assert hw.maestro.model("editor", owner="seed", decoder="chat") == "@seed~editor:maestro-1/chat"
    assert hw.maestro.model("@alice", maestro="maestro-1-fast") == "@alice:maestro-1-fast"
    assert hw.maestro.composite(["@a", "b"]) == "(@a | @b)"
    assert hw.maestro.composite(["@a", "@b"], "&") == "(@a & @b)"
    with pytest.raises(ValueError):
        hw.maestro.composite(["@a"])


def test_a_generic_alias_is_never_taken_for_a_model() -> None:
    # on Python 3.9 list[X] passes isinstance(_, type), and pydantic before 2.11 raises
    # TypeError from issubclass(list[X], BaseModel); the lenient fallback must not ask
    from pydantic import BaseModel

    from headwaters_ai._shared import _is_model, _lenient

    class Item(BaseModel):
        a: int = 0

    assert _is_model(Item)
    assert not _is_model(list[Item])
    assert not _is_model(dict[str, Item])
    built = _lenient(list[Item], [{"a": "not an int"}])
    assert isinstance(built[0], Item)


def test_an_explicit_443_is_the_same_api(api: Api) -> None:
    hw = api.client([json_reply({"success": True})], base_url="https://api.headwaters.ai:443/v1")
    run(hw.account.me())
    assert str(api.last.url) == "https://api.headwaters.ai/auth/me"
    assert hw.core.base_url == "https://api.headwaters.ai/v1"


@pytest.mark.parametrize("bad", ["http://api.headwaters.ai/v1", "http://10.0.0.5:8000", "ftp://api.headwaters.ai"])
def test_plain_http_is_refused_when_the_client_is_made(bad: str) -> None:
    with pytest.raises(ValueError, match="must be https"):
        Headwaters(api_key=KEY, base_url=bad)


@pytest.mark.parametrize("ok", ["http://localhost:8000/v1", "http://127.0.0.1:8000", "http://[::1]:8000/v1"])
def test_plain_http_is_taken_for_this_machine(ok: str) -> None:
    assert Headwaters(api_key=KEY, base_url=ok).core.base_url == ok.rstrip("/")


@pytest.mark.parametrize(
    "bad, says",
    [
        ("api.headwaters.ai/v1", "needs its scheme"),
        ("https://api.headwaters.ai/v1?x=1", "scheme, host and path only"),
        ("https://u:p@api.headwaters.ai", "scheme, host and path only"),
    ],
)
def test_a_base_url_without_a_scheme_or_with_extras_is_refused_when_the_client_is_made(bad: str, says: str) -> None:
    with pytest.raises(ValueError, match=says):
        Headwaters(api_key=KEY, base_url=bad)
