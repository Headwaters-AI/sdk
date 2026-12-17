"""Each method's request: its method, path, query and body. What is SENT is the
contract here, and the reply is only what lets the method finish. Every case runs
on the sync client and on the async one."""

from __future__ import annotations

import json
import re
from typing import Any, Callable, Optional

import pytest

from headwaters_ai import Headwaters
from headwaters_ai.types import ChoiceOption, FaceCreateParams

from .conftest import KEY, Api, collect, json_reply, refusal, run, sse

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
    Case("states.task", lambda hw: hw.states.task(S, key="goal", author="ada", ttl_seconds=60), "POST", f"/v1/states/{S}/task", body={"key": "goal", "author": "ada", "ttl_seconds": 60}, reply=REPLY),
    Case("states.task, agent= (the older name) is sent as author", lambda hw: hw.states.task(S, key="goal", agent="ada"), "POST", f"/v1/states/{S}/task", body={"key": "goal", "author": "ada"}, reply=REPLY),
    Case("states.task, with a prompt, models, cookbooks and rules", lambda hw: hw.states.task(S, key="goal", author="ada", prompt="plan it", models=["@o~f:maestro-1/d", "d"], cookbooks=["c"], rules="be brief"), "POST", f"/v1/states/{S}/task", body={"key": "goal", "author": "ada", "prompt": "plan it", "models": ["@o~f:maestro-1/d", "d"], "cookbooks": ["c"], "rules": "be brief"}, reply=REPLY),
    Case("states.release", lambda hw: hw.states.release(S, key="goal", author="ada"), "POST", f"/v1/states/{S}/release", body={"key": "goal", "author": "ada"}, reply=REPLY),
    Case("states.release", lambda hw: hw.states.release(S, key="goal"), "POST", f"/v1/states/{S}/release", body={"key": "goal"}, reply=REPLY),
    Case("states.release_all", lambda hw: hw.states.release_all(S, author="ada"), "POST", f"/v1/states/{S}/release-all", body={"author": "ada"}, reply=REPLY),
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
    Case("items.add sends ttl_seconds", lambda hw: hw.states.items.add(S, {"type": "premise", "key": "the oven is off", "value": "Checked by hand", "kind": "test", "status": "verified", "ttl_seconds": 3600}), "POST", f"/v1/states/{S}/items", body={"type": "premise", "key": "the oven is off", "value": "Checked by hand", "kind": "test", "status": "verified", "ttl_seconds": 3600}, reply=REPLY),
    Case("items.edit sends ttl_seconds None as null", lambda hw: hw.states.items.edit(S, "the oven is off", {"ttl_seconds": None}), "PATCH", f"/v1/states/{S}/items/the oven is off", body={"ttl_seconds": None}, reply=REPLY),
    Case("items.edit sends None as null, origin human as authority", lambda hw: hw.states.items.edit(S, "goal", {"role": None, "origin": "human", "touches": None, "p": 0.5}), "PATCH", f"/v1/states/{S}/items/goal", body={"role": None, "origin": "authority", "touches": None, "p": 0.5}, reply=REPLY),
    Case(
        "items.edit: as and await human are sent as author and authority; a note; context typed",
        lambda hw: hw.states.items.edit(S, "goal", {"await": "human", "as": "ada", "note": "a remark", "context": ["msg_h1", "free text", {"id": "dec_1"}]}),
        "PATCH",
        f"/v1/states/{S}/items/goal",
        body={"await": "authority", "author": "ada", "note": "a remark", "context": [{"id": "msg_h1"}, {"type": "note", "text": "free text"}, {"id": "dec_1"}]},
        reply=REPLY,
    ),
    Case("items.add: a lone role is sent as kind, as as author", lambda hw: hw.states.items.add(S, {"key": "t", "value": "x", "role": "test", "as": "ada"}), "POST", f"/v1/states/{S}/items", body={"key": "t", "value": "x", "kind": "test", "author": "ada"}, reply=REPLY),
    Case("items.add: a message keeps its role", lambda hw: hw.states.items.add(S, {"type": "message", "role": "assistant", "content": "hi", "about": "goal", "as": "ada"}), "POST", f"/v1/states/{S}/items", body={"type": "message", "role": "assistant", "content": "hi", "about": "goal", "author": "ada"}, reply=REPLY),
    Case("items.delete", lambda hw: hw.states.items.delete(S, "old key", author="ada"), "DELETE", f"/v1/states/{S}/items/old key", query={"as": "ada"}, no_body=True, reply=REPLY),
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
    assert api.sent[1].body == {"type": "premise", "key": "goal", "value": "Find why churn jumped in October", "kind": "goal"}


def test_a_key_goes_in_the_path_encoded(api: Api) -> None:
    hw = api.client([json_reply(REPLY)])
    run(hw.states.items.edit(S, "a/b c", {"status": "verified"}))
    assert api.sent[0].url.raw_path.decode() == f"/v1/states/{S}/items/a%2Fb%20c"


NO_PARTS_MSG = "Say which parts of the causal state to send: graph, log, query, keys or synopsis (any mix)."


def test_create_closes_the_state_when_its_goal_is_refused(api: Api) -> None:
    hw = api.client([json_reply({"id": S, "object": "state"}), json_reply({"detail": "no"}, 422), json_reply({"id": S, "deleted": True})])
    refusal(lambda: hw.states.create(goal="g"))
    assert [(x.method, x.path) for x in api.sent] == [("POST", "/v1/states"), ("POST", f"/v1/states/{S}/items"), ("DELETE", f"/v1/states/{S}")]


def test_maestro_choices_with_a_causal_state_names_it_and_reads_the_option_ids_the_server_wrote(api: Api) -> None:
    out = json.dumps({"options": [{"id": "opt_1", "name": "logs"}]})
    hw = api.client(
        [
            json_reply({"choices": [{"name": "logs", "description": "read the logs"}],
                        "causal_state": {"id": S, "premises": 1, "log_items": 0, "log_dropped": 0, "written": ["cho_1", "cho_1"]}}),
            json_reply({"id": S, "log": {"data": [{"type": "function_call_output", "call_id": "cho_1", "output": out}, {"type": "function_call", "call_id": "cho_1"}]}}),
        ]
    )
    r = run(hw.maestro.choices(face="@seed~product-manager", causal_state={"id": S, "graph": True, "log": True}, question="What to check first?"))
    s = api.sent
    assert s[0].body == {"model": "@seed~product-manager:maestro-1", "causal_state": {"id": S, "graph": True, "log": True}, "instructions": "What to check first?"}
    assert s[1].method == "GET" and s[1].path == f"/v1/states/{S}" and s[1].query == {"log": "true", "order": "desc", "limit": "20"}
    assert len(s) == 2
    assert r.choices_item == "cho_1" and r.choices is not None and r.choices[0].id == "opt_1"
    assert r.causal_state is not None and r.causal_state.premises == 1


def test_maestro_choices_keeps_the_paid_answer_when_the_id_read_fails(api: Api) -> None:
    hw = api.client([json_reply({"choices": [{"name": "x", "description": "y"}], "causal_state": {"written": ["cho_1"]}}), json_reply({"detail": "gone"}, 404)])
    r = run(hw.maestro.choices(face="@a", state_id=S, premise="goal"))
    assert r.choices is not None and r.choices[0].name == "x" and r.choices_item == "cho_1"


def test_maestro_choices_state_id_with_premise_reads_it_and_alone_is_refused_before_any_request(api: Api) -> None:
    hw = api.client([json_reply({"choices": []})])
    run(hw.maestro.choices(face="@a", state_id=S, premise="goal", state="my own text"))
    assert api.sent[0].body == {"model": "@a:maestro-1", "state": "my own text", "causal_state": {"id": S, "keys": ["goal"]}}
    with pytest.raises(ValueError, match=re.escape(NO_PARTS_MSG)):
        run(hw.maestro.choices(face="@a", state_id=S))
    with pytest.raises(ValueError) as ei:
        run(hw.maestro.choices(face="@a", causal_state={"id": S}))
    assert str(ei.value) == NO_PARTS_MSG
    with pytest.raises(ValueError, match="Describe the state"):
        run(hw.maestro.choices(face="@a"))
    assert len(api.sent) == 1


def test_maestro_decide_with_a_causal_state_takes_the_decision_ids_from_written(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"model": "m", "answers": [
                {"name": "pick", "type": "choice", "choice": "logs", "probabilities": [{"value": "logs", "probability": 0.8}, {"value": "ask", "probability": 0.2}]},
                {"name": "q2", "type": "refusal"},
                {"name": "q3", "type": "predicate", "probability": 0.7}],
                "causal_state": {"id": S, "written": ["dec_1", "dec_3"]}, "usage": {}}),
        ]
    )
    r = run(
        hw.maestro.decide(
            face="@seed~senior-software-engineer",
            causal_state={"id": S, "keys": ["goal"]},
            depends_on=["goal"],
            questions=[{"type": "predicate", "name": "q2", "instructions": "a?"}, {"type": "predicate", "name": "q3", "instructions": "b?"}],
            options=[{"name": "logs", "description": "read the logs"}, {"value": "ask", "description": "ask support"}],
        )
    )
    assert len(api.sent) == 1
    assert api.sent[0].body == {
        "model": "@seed~senior-software-engineer:maestro-1/jev-latest",
        "questions": [{"type": "predicate", "name": "q2", "instructions": "a?"}, {"type": "predicate", "name": "q3", "instructions": "b?"},
                      {"type": "choice", "name": "pick", "instructions": "Which of these would you pick?", "choices": [{"value": "logs", "description": "read the logs"}, {"value": "ask", "description": "ask support"}]}],
        "causal_state": {"id": S, "keys": ["goal"]},
        "depends_on": ["goal"],
    }
    assert r.decision_items == ["dec_3", "dec_1"]


def test_maestro_decide_refuses_a_bad_option_no_input_and_depends_on_without_a_state(api: Api) -> None:
    hw = api.client([json_reply({})])
    with pytest.raises(ValueError, match=r"options\[1\] has no name"):
        run(hw.maestro.decide(face="@a", input="x", options=[{"name": "a", "description": ""}, {"description": "b"}]))
    with pytest.raises(ValueError, match="Describe the state"):
        run(hw.maestro.decide(face="@a", questions=[{"type": "predicate", "name": "q", "instructions": "x?"}]))
    with pytest.raises(ValueError, match="depends_on needs a causal state"):
        run(hw.maestro.decide(face="@a", input="x", depends_on=["g"], questions=[{"type": "predicate", "name": "q", "instructions": "x?"}]))
    assert api.sent == []


def test_maestro_decide_rank_names_the_premise_and_writes_each_p_naming_the_decision_the_server_wrote(api: Api) -> None:
    hw = api.client(
        [
            json_reply({"data": [{"type": "premise", "key": "menu", "op": "or", "candidates": ["a", "b"], "children": ["a", "b"]},
                                 {"type": "premise", "key": "a", "value": "A", "children": []}, {"type": "premise", "key": "b", "value": "B", "children": []}]}),
            json_reply({"answers": [{"name": "rank", "type": "choice", "choice": "b", "probabilities": [{"value": "a", "probability": 0.4}, {"value": "b", "probability": 0.6}]}],
                        "causal_state": {"written": ["dec_7"]}}),
            json_reply(REPLY),
            json_reply(REPLY),
        ]
    )
    r = run(hw.maestro.decide(face="@alice", state_id=S, rank="menu"))
    s = api.sent
    assert s[0].query == {"format": "json", "all": "true"}
    assert s[1].body == {"model": "@alice:maestro-1/jev-latest", "causal_state": {"id": S, "keys": ["menu"]}, "depends_on": ["menu"],
                         "questions": [{"type": "choice", "name": "rank", "instructions": 'Which candidate for "menu" should be tried first?',
                                        "choices": [{"value": "a", "description": "A"}, {"value": "b", "description": "B"}]}]}
    assert [(x.method, x.path, x.body) for x in s[2:]] == [
        ("PATCH", f"/v1/states/{S}/items/a", {"p": 0.4, "decision": "dec_7"}),
        ("PATCH", f"/v1/states/{S}/items/b", {"p": 0.6, "decision": "dec_7"}),
    ]
    assert r.weigh is not None and r.weigh.weights == {"a": 0.4, "b": 0.6} and r.weigh.decision == "dec_7"


def test_maestro_systemone_sends_the_questions_keyed_by_id_with_a_causal_state(api: Api) -> None:
    hw = api.client([json_reply({"answers": {}})])
    run(hw.maestro.systemone(face="@a", questions={"go": {"type": "noul", "instructions": "Go?"}}, causal_state={"id": S, "synopsis": True}, depends_on=["goal"]))
    assert api.sent[0].path == "/v1/systemone"
    assert api.sent[0].body == {"model": "@a:maestro-1/jev-latest", "questions": {"go": {"type": "noul", "instructions": "Go?"}}, "causal_state": {"id": S, "synopsis": True}, "depends_on": ["goal"]}


def test_a_causal_state_the_server_would_refuse_is_refused_on_every_route_before_any_request(api: Api) -> None:
    hw = api.client([json_reply({})])
    m = [{"role": "user", "content": "hi"}]
    for call in (
        lambda: hw.chat.completions.create(model="@a:maestro-1/m", messages=m, causal_state={"id": S}),
        lambda: hw.responses.create(model="@a", input="x", causal_state={"id": S, "keys": []}),
        lambda: hw.messages.create(model="@a", messages=m, max_tokens=5, causal_state={"id": S, "graph": False}),
        lambda: hw.maestro.decide(face="@a", input="x", causal_state={"id": S}, questions=[{"type": "predicate", "name": "q", "instructions": "x?"}]),
    ):
        with pytest.raises(ValueError) as ei:
            run(call())
        assert str(ei.value) == NO_PARTS_MSG
    for cs, msg in (({"id": S, "keys": [f"k{i}" for i in range(41)]}, "at most 40"), ({"id": S, "query": ""}, "query is text"),
                    ({"id": S, "graph": True, "depth": 2}, "not depth"), ({"id": S, "keys": [".."]}, "not only dots")):
        with pytest.raises(ValueError, match=msg):
            run(hw.chat.completions.create(model="m", messages=m, causal_state=cs))
    assert api.sent == []
    run(hw.chat.completions.create(model="@a:maestro-1/m", messages=m, causal_state={"id": S, "log": True}))
    assert api.sent[0].body["causal_state"] == {"id": S, "log": True}


def test_a_chat_answer_carries_what_it_read_from_the_causal_state_on_its_body(api: Api) -> None:
    hw = api.client([json_reply({"id": "c", "object": "chat.completion", "choices": []}, 200, {"headwaters-causal-state": "premises=4; log_items=0; log_dropped=0"})])
    r = run(hw.chat.completions.create(model="@a:maestro-1/m", messages=[{"role": "user", "content": "hi"}], causal_state={"id": S, "graph": True}))
    assert r.causal_state is not None and r.causal_state.premises == 4 and r.causal_state.log_dropped == 0


def test_a_stream_says_what_it_read_from_the_causal_state(api: Api) -> None:
    hw = api.client([sse(["data: [DONE]\n\n"], {"headwaters-causal-state": "premises=3; log_items=2; log_dropped=1"})])
    st = run(hw.chat.completions.create(model="@a:maestro-1/m", messages=[{"role": "user", "content": "hi"}], stream=True, causal_state={"id": S, "graph": True}))
    assert st.causal_state == {"premises": 3, "log_items": 2, "log_dropped": 1}
    collect(st)


def test_a_premise_key_of_only_dots_or_with_brackets_is_refused_before_any_request(api: Api) -> None:
    hw = api.client([json_reply(REPLY)])
    bad = r"not only dots, and without \[\[ or \]\]"
    for call in (
        lambda: hw.states.items.add(S, {"key": "...", "value": 1}),
        lambda: hw.states.items.add(S, [{"key": "ok", "value": 1}, {"key": "a [[b]]", "value": 1}]),
        lambda: hw.states.items.edit(S, "..", {"value": 1}),
        lambda: hw.states.items.edit(S, "a", {"to": "x]]"}),
        lambda: hw.states.items.edit(S, "a", {"key": "."}),
        lambda: hw.states.items.delete(S, "[[a"),
        lambda: hw.states.get(S, keys=["a", ".."]),
        lambda: hw.maestro.choices(face="@a", state_id=S, premise=".."),
        lambda: hw.states.refine(S, "[[x]]", face="@a"),
    ):
        with pytest.raises(ValueError, match=bad):
            run(call())
    with pytest.raises(ValueError, match="kind replaces role and origin"):
        run(hw.states.items.add(S, {"key": "a", "value": 1, "kind": "fact", "role": "goal"}))
    assert api.sent == []
    run(hw.states.items.add(S, {"type": "message", "content": "[[a]]"}))
    assert len(api.sent) == 1


def test_states_get_reads_the_parts_asked_for_each_key_a_pair_and_nothing_unset(api: Api) -> None:
    hw = api.client([json_reply({"id": S, "graph": {"premises": []}}), json_reply({"id": S, "input": {"text": "the text"}})])
    run(hw.states.get(S, graph=True, keys=["a", "b/c"], log=False, at="ci_4"))
    assert api.sent[0].path == f"/v1/states/{S}"
    assert api.sent[0].query == {"graph": "true", "keys": ["a", "b/c"], "at": "ci_4"}
    assert run(hw.states.input(S, keys=["a"])) == "the text"
    assert api.sent[1].query == {"keys": "a", "format": "input"}


def test_premise_writes_take_kind_needs_reads_context_complete_and_a_decision_takes_gate(api: Api) -> None:
    hw = api.client([json_reply(REPLY)])
    run(hw.states.items.add(S, [{"key": "t", "value": "v", "kind": "test", "reads": ["a"], "context": ["msg_1", {"text": "why"}]},
                                {"key": "g", "value": "v", "kind": "goal", "needs": {"and": ["a", {"or": ["b", {"key": "c", "p": 0.4}]}]}},
                                {"type": "decision", "question": "q", "options": ["x"], "gate": True}]))
    run(hw.states.items.edit(S, "g", {"complete": None, "key": "g2", "needs": '"a" & "b"', "status": "refuted"}))
    assert len(api.sent[0].body["items"]) == 3
    assert api.sent[1].body == {"complete": None, "key": "g2", "needs": '"a" & "b"', "status": "refuted"}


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


def test_the_agent_goes_on_every_request_it_authors_what_an_inference_call_writes_too(api: Api) -> None:
    hw = api.client([json_reply(REPLY), json_reply({"choices": []}), json_reply({"data": []})], agent="ada-9")
    run(hw.states.items.add(S, {"key": "a", "value": 1}))
    run(hw.maestro.choices(face="@a", causal_state={"id": S, "graph": True}))
    run(hw.models.list())
    assert [x.headers.get("x-headwaters-agent") for x in api.sent] == ["ada-9", "ada-9", "ada-9"]
    assert "x-headwaters-session" not in api.sent[0].headers
    hw = api.client([json_reply({"data": []})])
    run(hw.models.list())
    assert "x-headwaters-agent" not in api.sent[0].headers


def test_release_all_defaults_to_the_client_agent(api: Api) -> None:
    hw = api.client([json_reply(REPLY)], agent="ada-9")
    run(hw.states.release_all(S))
    assert api.sent[0].body == {"author": "ada-9"}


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
