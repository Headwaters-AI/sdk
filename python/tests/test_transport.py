"""The transport: error mapping, the refusal under a 200, waits and retries,
streams, and keeping the key out of sight. Sync and async both."""

from __future__ import annotations

import pickle
import traceback
from typing import Any

import httpx
import pytest

from headwaters_ai import (
    MAX_RATE_LIMIT_WAIT_S,
    AsyncHeadwaters,
    Headwaters,
    HeadwatersError,
    held_error,
    stream_error_of,
)

from .conftest import KEY, Api, collect, json_reply, refusal, run, sse


# ---- error mapping ----------------------------------------------------------------------------


def test_detail_string_gives_the_sentence_and_the_status(api: Api) -> None:
    hw = api.client([json_reply({"detail": "no such face"}, 404)])
    e = refusal(lambda: hw.faces.get("nope"))
    assert e.status == 404 and e.status_code == 404
    assert e.message == "no such face"
    assert e.request == {"method": "GET", "path": "/v1/faces/nope"}


def test_detail_object_keeps_the_code_and_the_details(api: Api) -> None:
    body = {"detail": {"error": "insufficient_credit_for_rush", "message": "A rush costs $0.40 more."}}
    hw = api.client([json_reply(body, 402)])
    e = refusal(lambda: hw.compile.documents.make("d", rush=True))
    assert e.code == "insufficient_credit_for_rush"
    assert e.message == "A rush costs $0.40 more."
    assert e.details == body["detail"]
    assert "without rush" in (e.hint or "")


def test_error_code_shapes(api: Api) -> None:
    hw = api.client([json_reply({"error": "oauth_incomplete", "detail": "stopped partway"}, 502)])
    e = refusal(lambda: hw.chat.completions.create(model="m", messages=[]))
    assert (e.code, e.message) == ("oauth_incomplete", "stopped partway")
    assert "Nothing was charged" in (e.hint or "")
    hw = api.client([json_reply({"detail": "not here", "error_code": "oauth_only_unavailable"}, 422)])
    assert refusal(lambda: hw.chat.completions.create(model="m", messages=[])).code == "oauth_only_unavailable"


def test_a_nested_error_is_unwrapped(api: Api) -> None:
    hw = api.client([json_reply({"detail": {"error": {"message": "bad param", "code": "invalid_value"}}}, 400)])
    e = refusal(lambda: hw.chat.completions.create(model="m", messages=[]))
    assert (e.message, e.code) == ("bad param", "invalid_value")


def test_a_validation_422_lists_each_field(api: Api) -> None:
    hw = api.client([json_reply({"detail": [{"loc": ["body", "alias"], "msg": "Field required", "type": "missing"}]}, 422)])
    assert refusal(lambda: hw.faces.create({"name": "x"})).message == "body → alias: Field required"


def test_a_state_refusal_is_raised_with_its_body(api: Api) -> None:
    body = {"object": "state.reply", "error": 'the key "a" exists', "text": 'the key "a" exists'}
    hw = api.client([json_reply(body, 409)])
    e = refusal(lambda: hw.states.items.add("fs_1", {"key": "a", "value": 1}))
    assert (e.status, e.message, e.body) == (409, 'the key "a" exists', body)


def test_an_answer_that_is_not_json_says_the_server_is_not_the_api(api: Api) -> None:
    hw = api.client([httpx.Response(502, text="<html>bad gateway</html>", headers={"content-type": "text/html"})], max_retries=0)
    e = refusal(lambda: hw.models.list())
    assert e.status == 502
    assert "did not answer like the Headwaters API" in e.message


def test_402_and_401_carry_a_hint(api: Api) -> None:
    hw = api.client([json_reply({"detail": "Not enough credit"}, 402)])
    assert "Add credit" in (refusal(lambda: hw.models.list()).hint or "")
    assert "hwai account:topup" in (refusal(lambda: hw.models.list()).hint or "")
    hw = api.client([json_reply({"detail": "Invalid API key"}, 401)])
    assert "API key" in (refusal(lambda: hw.models.list()).hint or "")


def test_a_network_failure_is_status_0_names_the_route_and_is_not_retried_for_a_post(api: Api) -> None:
    hw = api.client([httpx.ConnectError("connection refused")])
    e = refusal(lambda: hw.states.create())
    assert e.status == 0
    assert "connection refused" in e.message
    assert "POST /v1/states" in e.message
    assert len(api.sent) == 1


def test_a_network_failure_on_a_get_is_retried(api: Api) -> None:
    hw = api.client([httpx.ConnectError("down"), httpx.ConnectError("down"), json_reply({"data": []})])
    run(hw.models.list())
    assert len(api.sent) == 3
    assert [w for _, w in api.waits] == ["retry", "retry"]


# ---- the 200 that carries a refusal -----------------------------------------------------------


def test_a_held_chat_whose_body_is_the_refusal_is_raised_with_its_real_status(api: Api) -> None:
    held = {"detail": "the face did not finish", "error": {"message": "timed out", "type": "timeout", "code": "504", "status": 504}}
    hw = api.client([json_reply(held, headers={"x-headwaters-held": "1"})])
    e = refusal(lambda: hw.chat.completions.create(model="m", messages=[{"role": "user", "content": "hi"}]))
    assert (e.status, e.message, e.code) == (504, "the face did not finish", "timeout")


def test_a_held_decision_refusal_is_raised_even_without_the_header(api: Api) -> None:
    hw = api.client([json_reply({"detail": "decision model failed", "error": {"message": "x", "status": 503, "code": "model_error"}})])
    e = refusal(lambda: hw.maestro.decide(face="@a", input="x", questions=[]))
    assert (e.status, e.code) == (503, "model_error")


def test_an_answer_in_any_format_is_never_read_as_a_refusal() -> None:
    assert held_error({"object": "chat.completion", "choices": [], "error": {"message": "x"}}) is None
    assert held_error({"object": "response", "output": [], "error": {"message": "x"}}) is None
    assert held_error({"type": "message", "content": [], "error": {"message": "x"}}) is None
    assert held_error({"answers": [], "error": {"message": "x"}}) is None
    assert held_error({"object": "state.reply", "text": "x", "error": {"message": "x"}}) is None


def test_a_stream_that_is_one_bare_json_refusal_under_a_200_is_raised(api: Api) -> None:
    hw = api.client([sse(['{"error": {"message": "model is overloaded", "type": "overloaded_error"}}'])])
    stream = run(hw.chat.completions.create(model="m", messages=[], stream=True))
    with pytest.raises(HeadwatersError) as ei:
        collect(stream)
    assert (ei.value.status, ei.value.message) == (503, "model is overloaded")


# ---- 429 and 5xx ------------------------------------------------------------------------------


def test_a_429_with_retry_after_is_waited_out_once_then_asked_again(api: Api) -> None:
    hw = api.client([json_reply({"detail": "Rate limit: 60 a minute"}, 429, {"retry-after": "7"}), json_reply({"id": "fs_1"})])
    s = run(hw.states.create())
    assert s.id == "fs_1"
    assert len(api.sent) == 2
    assert api.waits == [(7, "rate_limit")]


def test_a_second_429_is_given_back_with_its_hint(api: Api) -> None:
    r = json_reply({"detail": "Rate limit: 60 a minute"}, 429, {"retry-after": "1"})
    hw = api.client([r, r, json_reply({})])
    e = refusal(lambda: hw.models.list())
    assert len(api.sent) == 2
    assert (e.status, e.retry_after) == (429, 1)
    assert "Wait that long" in (e.hint or "")


def test_a_429_for_a_used_allowance_or_a_wait_past_the_cap_is_not_waited(api: Api) -> None:
    hw = api.client([json_reply({"detail": "Your plan allowance is used"}, 429, {"retry-after": "5"})])
    e = refusal(lambda: hw.models.list())
    assert len(api.sent) == 1
    assert "api_fallback" in (e.hint or "")
    hw = api.client([json_reply({"detail": "Rate limit"}, 429, {"retry-after": str(MAX_RATE_LIMIT_WAIT_S + 1)})])
    refusal(lambda: hw.models.list())
    assert len(api.sent) == 1


def test_a_get_503_is_retried_up_to_max_retries(api: Api) -> None:
    down = json_reply({"detail": "down"}, 503)
    hw = api.client([down, down, json_reply({"data": []})])
    run(hw.models.list())
    assert len(api.sent) == 3


def test_max_retries_0_gives_the_first_503_back(api: Api) -> None:
    hw = api.client([json_reply({"detail": "down"}, 503)], max_retries=0)
    refusal(lambda: hw.models.list())
    assert len(api.sent) == 1


def test_per_request_max_retries(api: Api) -> None:
    hw = api.client([json_reply({"detail": "down"}, 503)])
    refusal(lambda: hw.models.list(options={"max_retries": 0}))
    assert len(api.sent) == 1


def test_a_post_500_or_503_without_retry_after_is_never_retried(api: Api) -> None:
    for status in (500, 503):
        hw = api.client([json_reply({"detail": "down"}, status), json_reply({})])
        refusal(lambda: hw.maestro.choices(face="@a", state="x"))
        assert len(api.sent) == 1


def test_a_post_503_marked_retryable_is_sent_again_after_its_wait(api: Api) -> None:
    hw = api.client([json_reply({"detail": "warming up", "retryable": True}, 503, {"retry-after": "3"}), json_reply({"choices": []})])
    r = run(hw.maestro.choices(face="@a", state="x"))
    assert r.choices == []
    assert len(api.sent) == 2
    assert api.waits == [(3, "warm_up")]


def test_a_post_or_patch_503_not_marked_retryable_is_not_sent_again(api: Api) -> None:
    hw = api.client([json_reply({"detail": "busy"}, 503, {"retry-after": "2"}), json_reply({"choices": []})])
    assert refusal(lambda: hw.maestro.choices(face="@a", state="x")).status == 503
    assert len(api.sent) == 1
    hw = api.client([json_reply({"detail": "busy"}, 503, {"retry-after": "2"}), json_reply({})])
    assert refusal(lambda: hw.states.items.edit("s1", "a", {"value": 1})).status == 503
    assert len(api.sent) == 1 and api.waits == []


def test_a_get_503_that_names_a_wait_is_sent_again_marked_or_not(api: Api) -> None:
    hw = api.client([json_reply({"detail": "busy"}, 503, {"retry-after": "2"}), json_reply({"data": []})])
    run(hw.models.list())
    assert len(api.sent) == 2


def test_a_503_that_says_retryable_false_is_not_waited(api: Api) -> None:
    hw = api.client([json_reply({"detail": "no", "retryable": False}, 503, {"retry-after": "3"})])
    refusal(lambda: hw.maestro.choices(face="@a", state="x"))
    assert len(api.sent) == 1


def test_a_timeout_is_status_0_and_says_how_long(api: Api) -> None:
    hw = api.client([httpx.ReadTimeout("slow")], timeout=0.05, max_retries=0)
    e = refusal(lambda: hw.models.list())
    assert e.status == 0
    assert "Timed out after 0.05s" in e.message


class Ticking(httpx.SyncByteStream, httpx.AsyncByteStream):
    """A body that moves the test's clock on by ``step`` seconds with each chunk."""

    def __init__(self, api: Api, chunks: list[bytes], step: float) -> None:
        self.api, self.chunks, self.step = api, chunks, step

    def __iter__(self) -> Any:
        for c in self.chunks:
            self.api.clock += self.step
            yield c

    async def __aiter__(self):  # type: ignore[no-untyped-def,override]
        for c in self.chunks:
            self.api.clock += self.step
            yield c


def test_the_timeout_is_one_deadline_keep_alive_spaces_do_not_extend_it(api: Api) -> None:
    # a held call that sends a space every 0.1 s, for 2 s, then its answer
    chunks = [b" "] * 20 + [b'{"id": "c", "object": "chat.completion", "choices": []}']
    held = lambda _s: httpx.Response(  # noqa: E731
        200, headers={"content-type": "application/json", "x-headwaters-held": "1"}, stream=Ticking(api, chunks, 0.1)
    )
    hw = api.client([held], timeout=0.5)
    e = refusal(lambda: hw.chat.completions.create(model="m", messages=[{"role": "user", "content": "hi"}]))
    assert e.status == 0
    assert "Timed out after 0.5s" in e.message
    assert "while the answer was read" in e.message
    # with time enough, the same answer is read
    hw = api.client([held], timeout=5)
    assert run(hw.chat.completions.create(model="m", messages=[{"role": "user", "content": "hi"}])).id == "c"


def test_the_waits_count_against_the_timeout(api: Api) -> None:
    hw = api.client([json_reply({"detail": "warming up", "retryable": True}, 503, {"retry-after": "3"}), json_reply({"choices": []})], timeout=2)
    e = refusal(lambda: hw.maestro.choices(face="@a", state="x"))
    assert "a wait of 3s before asking again would pass it" in e.message
    assert len(api.sent) == 1 and api.waits == []
    # 5xx retries on a GET, 1.5 s each by the server's Retry-After: the third would pass 4 s
    hw = api.client([json_reply({"detail": "down"}, 502, {"retry-after": "1"})], timeout=2.5, max_retries=5)
    e = refusal(lambda: hw.models.list())
    assert "Timed out after 2.5s" in e.message
    assert [w for w, _ in api.waits] == [1.0, 1.0]


def test_a_timeout_of_none_is_no_limit(api: Api) -> None:
    hw = api.client([json_reply({"data": []})])
    run(hw.models.list(options={"timeout": None}))
    assert len(api.sent) == 1


def test_a_held_request_whose_200_is_only_spaces_is_an_error_not_an_empty_answer(api: Api) -> None:
    spaces = lambda _s: httpx.Response(200, headers={"content-type": "application/json", "x-headwaters-held": "1"}, content=b"   \n  ")  # noqa: E731
    hw = api.client([spaces])
    e = refusal(lambda: hw.chat.completions.create(model="m", messages=[{"role": "user", "content": "hi"}]))
    assert e.status == 502 and "no body" in e.message
    # the routes read for a held refusal, with or without the header
    bare = lambda _s: httpx.Response(200, headers={"content-type": "application/json"}, content=b"  ")  # noqa: E731
    hw = api.client([bare])
    assert refusal(lambda: hw.maestro.choices(face="@a", state="x")).status == 502
    assert refusal(lambda: hw.maestro.decide(face="@a", input="x", questions=[])).status == 502


def test_an_empty_200_on_a_route_that_is_not_held_is_still_an_empty_answer(api: Api) -> None:
    hw = api.client([lambda _s: httpx.Response(200, content=b"")])
    run(hw.states.delete("fs_1"))


def test_a_redirect_is_not_followed(api: Api) -> None:
    hw = api.client([httpx.Response(307, headers={"location": "https://elsewhere.example/v1/choices"})], max_retries=0)
    e = refusal(lambda: hw.maestro.choices(face="@a", state="x"))
    assert e.status == 307
    assert len(api.sent) == 1
    hw = api.client([httpx.Response(302, headers={"location": "https://api.headwaters.ai/v1/other"})])
    assert refusal(lambda: hw.models.list()).status == 302
    assert len(api.sent) == 1


def test_a_redirect_is_not_followed_even_by_a_client_passed_in(api: Api) -> None:
    http: Any = httpx.Client(follow_redirects=True) if api.kind == "sync" else httpx.AsyncClient(follow_redirects=True)
    hw = api.client([httpx.Response(307, headers={"location": "https://elsewhere.example/x"})], http_client=http, max_retries=0)
    assert refusal(lambda: hw.models.list()).status == 307
    assert len(api.sent) == 1


def test_header_names_merge_whatever_their_case(api: Api) -> None:
    hw = api.client(
        [json_reply({})],
        default_headers={"authorization": "Bearer other", "content-type": "text/plain", "accept": "text/html", "x-trace": "d"},
    )
    run(hw.states.items.add("fs_1", {"key": "a", "value": 1}, options={"headers": {"X-TRACE": "r", "AUTHORIZATION": "Bearer third"}}))
    h = api.last.headers
    # httpx.Headers joins two values of one name with a comma: each has one here
    assert h.get_list("authorization") == [f"Bearer {KEY}"]
    assert h.get_list("content-type") == ["application/json"]
    assert h.get_list("accept") == ["text/html"]
    assert h.get_list("x-trace") == ["r"]


# ---- streaming --------------------------------------------------------------------------------


def chunk(content: str) -> str:
    import json

    return json.dumps({"id": "c", "object": "chat.completion.chunk", "model": "m", "choices": [{"index": 0, "delta": {"content": content}, "finish_reason": None}]})


def test_chunks_split_mid_event_and_mid_line_keep_alives_and_done(api: Api) -> None:
    one = f"data: {chunk('Hel')}\n\n"
    two = f"data: {chunk('lo')}\n\n"
    hw = api.client([sse([": keep-alive\n\n", one[:17], one[17:] + two[:5], two[5:], "data: [DONE]\n\n", f"data: {chunk('never')}\n\n"])])
    stream = run(hw.chat.completions.create(model="m", messages=[{"role": "user", "content": "hi"}], stream=True))
    text = "".join(c.choices[0].delta.content or "" for c in collect(stream))
    assert text == "Hello"
    assert api.last.body == {"model": "m", "messages": [{"role": "user", "content": "hi"}], "stream": True}
    assert api.last.headers["accept"] == "text/event-stream"


def test_a_multibyte_character_split_across_chunks_is_put_back_together(api: Api) -> None:
    raw = f"data: {chunk('café ✓')}\n\n".encode()
    hw = api.client([sse([raw[:-6], raw[-6:]])])
    stream = run(hw.chat.completions.create(model="m", messages=[], stream=True))
    assert "".join(c.choices[0].delta.content or "" for c in collect(stream)) == "café ✓"


def test_an_error_event_after_the_200_is_raised_in_each_format(api: Api) -> None:
    e1 = stream_error_of('{"error": {"message": "late", "code": 503}}')
    assert e1 is not None and e1.status == 503
    e2 = stream_error_of('{"type": "error", "code": "429", "message": "slow down"}')
    assert e2 is not None and e2.status == 429
    m = stream_error_of('{"type": "error", "error": {"type": "overloaded_error", "message": "busy"}}')
    assert m is not None and (m.status, m.code) == (503, "overloaded_error")
    assert stream_error_of('{"choices": [], "error": null}') is None

    hw = api.client([sse([f"data: {chunk('a')}\n\n", 'event: error\ndata: {"type": "error", "error": {"type": "rate_limit_error", "message": "too many"}}\n\n'])])
    stream = run(hw.messages.create(model="m", max_tokens=5, messages=[], stream=True))
    got: list[Any] = []

    async def agen() -> None:
        async for c in stream:
            got.append(c)

    with pytest.raises(HeadwatersError) as ei:
        if api.kind == "async":
            run(agen())
        else:
            for c in stream:
                got.append(c)
    assert len(got) == 1
    assert ei.value.status == 429


def test_named_events_are_kept(api: Api) -> None:
    hw = api.client([sse(['event: message_start\ndata: {"type":"message_start"}\n\n', 'event: message_stop\ndata: {"type":"message_stop"}\n\n'])])
    stream = run(hw.messages.create(model="m", max_tokens=5, messages=[], stream=True))
    assert [ev.event for ev in collect(stream.events())] == ["message_start", "message_stop"]


def test_a_refusal_before_the_stream_starts_is_raised_by_create(api: Api) -> None:
    hw = api.client([json_reply({"detail": "Not enough credit"}, 402)])
    assert refusal(lambda: hw.chat.completions.create(model="m", messages=[], stream=True)).status == 402


def test_a_stream_can_be_read_once(api: Api) -> None:
    hw = api.client([sse([f"data: {chunk('a')}\n\n"])])
    stream = run(hw.chat.completions.create(model="m", messages=[], stream=True))
    collect(stream)
    with pytest.raises(RuntimeError):
        collect(stream)


# ---- the key is never shown -------------------------------------------------------------------


def _shown(x: Any) -> list[str]:
    return [repr(x), str(x), repr(vars(x)) if hasattr(x, "__dict__") else ""]


def test_the_key_is_not_in_the_client_its_core_or_their_attributes(api: Api) -> None:
    hw = api.client([json_reply({})])
    for s in [*_shown(hw), *_shown(hw.core), repr(vars(hw.core)), repr(hw.core._key)]:
        assert KEY not in s
        assert KEY[8:] not in s
    with pytest.raises(TypeError):
        pickle.dumps(hw.core._key)


def test_the_key_is_not_in_any_error(api: Api) -> None:
    errs: list[HeadwatersError] = []
    hw = api.client([json_reply({"detail": "Invalid API key"}, 401)])
    errs.append(refusal(lambda: hw.models.list()))
    hw = api.client([httpx.Response(500, text="nope", headers={"content-type": "text/plain"})], max_retries=0)
    errs.append(refusal(lambda: hw.models.list()))
    hw = api.client([httpx.ConnectError("fetch failed")], max_retries=0)
    errs.append(refusal(lambda: hw.models.list()))
    hw = api.client([httpx.ReadTimeout("slow")], max_retries=0)
    errs.append(refusal(lambda: hw.models.list()))
    for e in errs:
        tb = "".join(traceback.format_exception(type(e), e, e.__traceback__))
        for s in [str(e), repr(e), tb, repr(vars(e)), repr(pickle.loads(pickle.dumps(e)).__dict__)]:
            assert KEY not in s
        assert e.__cause__ is None


def test_a_missing_key_is_refused_naming_the_env_var() -> None:
    for cls in (Headwaters, AsyncHeadwaters):
        with pytest.raises(HeadwatersError, match="HEADWATERS_API_KEY"):
            cls()


def test_the_key_is_read_from_headwaters_api_key(api: Api, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HEADWATERS_API_KEY", "hw_from_env")
    hw = api.client([json_reply({"data": []})], api_key=None)
    run(hw.models.list())
    assert api.last.headers["authorization"] == "Bearer hw_from_env"


def test_the_old_env_var_is_not_read(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("HW_API_KEY", "hw_old")
    with pytest.raises(HeadwatersError):
        Headwaters()
