"""The live smoke test, against https://api.headwaters.ai (or HEADWATERS_BASE_URL). Runs only
with HEADWATERS_API_KEY set and HEADWATERS_LIVE=1. It makes one state and deletes it,
reads faces, models and one compile status, and makes three small billed calls
(choices, a decision and one streamed chat). It creates, compiles, publishes and
shares no face.

Every request and response is saved under out/live/ (gitignored), with the
Authorization header replaced, so they can be read before a pass is trusted.
"""

from __future__ import annotations

import asyncio
import gzip
import json
import os
import shutil
import time
import zlib
from pathlib import Path
from typing import Any, Iterator, Optional

import httpx
import pytest

from headwaters_ai import AsyncHeadwaters, Headwaters, HeadwatersError

# read at import: the unit tests' fixture clears the environment for each test
KEY = os.environ.get("HEADWATERS_API_KEY", "").strip()
BASE_URL = os.environ.get("HEADWATERS_BASE_URL") or None
LIVE = os.environ.get("HEADWATERS_LIVE") == "1" and bool(KEY)
OUT = Path(__file__).resolve().parent.parent / "out" / "live"
FACE_A = os.environ.get("HEADWATERS_LIVE_FACE_A", "@seed~product-manager")
FACE_B = os.environ.get("HEADWATERS_LIVE_FACE_B", "@seed~senior-software-engineer")
CHAT_FACE = os.environ.get("HEADWATERS_LIVE_CHAT_FACE", "@seed~editor")
#: The chat model to stream from. Default: the cheapest chat model models.list names.
CHAT_MODEL = os.environ.get("HEADWATERS_LIVE_CHAT_MODEL")

pytestmark = pytest.mark.skipif(not LIVE, reason="the live test runs with HEADWATERS_LIVE=1 and HEADWATERS_API_KEY")


class Recorder:
    """Saves each exchange as one JSON file. The key never reaches a file."""

    def __init__(self) -> None:
        self.n = 0
        self.files: list[Path] = []

    def save(self, request: httpx.Request, status: int, headers: httpx.Headers, body: bytes, started: float) -> None:
        self.n += 1
        h = dict(request.headers)
        for k in list(h):
            if k.lower() == "authorization":
                h[k] = "Bearer [redacted]"
        raw = request.content
        try:
            req_body: Any = json.loads(raw) if raw else None
        except ValueError:
            req_body = raw.decode("utf-8", "replace")
        # the sync recorder sees the bytes as sent, before httpx decodes them
        enc = headers.get("content-encoding", "")
        if enc == "gzip" and body[:2] == b"\x1f\x8b":
            body = gzip.decompress(body)
        elif enc == "deflate":
            body = zlib.decompress(body)
        text = body.decode("utf-8", "replace")
        try:
            resp_body: Any = json.loads(text)
        except ValueError:
            resp_body = text
        name = f"{self.n:02d}-{request.method}-{request.url.path.lstrip('/').replace('/', '_')}.json"
        doc = {
            "request": {"method": request.method, "url": str(request.url), "headers": h, "body": req_body},
            "response": {"status": status, "ms": round((time.time() - started) * 1000), "headers": dict(headers), "body": resp_body},
        }
        out = json.dumps(doc, indent=2, ensure_ascii=False)
        assert KEY not in out
        p = OUT / name
        p.write_text(out)
        self.files.append(p)


class Tee(httpx.SyncByteStream):
    def __init__(self, inner: httpx.SyncByteStream, done: Any) -> None:
        self.inner, self.done, self.buf = inner, done, bytearray()

    def __iter__(self) -> Iterator[bytes]:
        for c in self.inner:
            self.buf.extend(c)
            yield c

    def close(self) -> None:
        self.inner.close()
        self.done(bytes(self.buf))


class Recording(httpx.BaseTransport):
    def __init__(self, rec: Recorder) -> None:
        self.inner = httpx.HTTPTransport()
        self.rec = rec

    def handle_request(self, request: httpx.Request) -> httpx.Response:
        started = time.time()
        resp = self.inner.handle_request(request)
        assert isinstance(resp.stream, httpx.SyncByteStream)
        resp.stream = Tee(resp.stream, lambda body: self.rec.save(request, resp.status_code, resp.headers, body, started))
        return resp


class ARecording(httpx.AsyncBaseTransport):
    def __init__(self, rec: Recorder) -> None:
        self.inner = httpx.AsyncHTTPTransport()
        self.rec = rec

    async def handle_async_request(self, request: httpx.Request) -> httpx.Response:
        started = time.time()
        resp = await self.inner.handle_async_request(request)
        body = await resp.aread()
        self.rec.save(request, resp.status_code, resp.headers, body, started)
        # the body is decoded now, so the rebuilt response must not claim an encoding
        headers = [(k, v) for k, v in resp.headers.multi_items() if k.lower() not in ("content-encoding", "content-length")]
        return httpx.Response(resp.status_code, headers=headers, content=body, request=request)


@pytest.fixture(scope="module")
def rec() -> Iterator[Recorder]:
    shutil.rmtree(OUT, ignore_errors=True)
    OUT.mkdir(parents=True)
    yield Recorder()


@pytest.fixture(scope="module")
def hw(rec: Recorder) -> Iterator[Headwaters]:
    client = Headwaters(
        api_key=KEY,
        base_url=BASE_URL,
        agent=f"sdk-py-smoke-{int(time.time())}",
        http_client=httpx.Client(transport=Recording(rec), timeout=600),
    )
    yield client
    client.close()


LOG: dict[str, Any] = {}
STATE: dict[str, Optional[str]] = {"id": None}


def body_of(rec: Recorder, path_part: str, method: str = "POST") -> dict[str, Any]:
    """The last saved request to a path, as sent."""
    for p in reversed(rec.files):
        d = json.loads(p.read_text())
        if d["request"]["method"] == method and path_part in d["request"]["url"]:
            b: dict[str, Any] = d["request"]["body"]
            return b
    raise AssertionError(f"no {method} {path_part} was sent")


def test_reads_the_account_and_the_models(hw: Headwaters) -> None:
    bal = hw.account.balance()
    LOG["balance_before"] = bal.balance_usd
    assert isinstance(bal.account_id, str)
    usage = hw.account.usage(group_by="face")
    LOG["usage_rows"] = len(usage.rows)
    assert all("provider_cost_usd" not in r.model_dump() for r in [*usage.rows, usage.totals])
    models = hw.models.list(kind="decision")
    assert "jev-latest" in [m.id for m in models.data]
    assert hw.account.me().success is True


def test_reads_faces_a_page_and_one_face(hw: Headwaters) -> None:
    page = hw.faces.list(limit=2).page()
    assert isinstance(page.data, list)
    alias = FACE_A.replace("@seed~", "")
    f = hw.faces.get(alias)
    assert f.alias == alias


# compile status is readable only for a face the key's account owns: name one with a compiled
# document, or the test is skipped (a seed face belongs to the seed account, so it answers 404)
OWN_FACE = os.environ.get("HEADWATERS_LIVE_OWN_FACE", "").strip()


@pytest.mark.skipif(not OWN_FACE, reason="set HEADWATERS_LIVE_OWN_FACE to an alias you own with a compiled document")
def test_reads_one_compile_status(hw: Headwaters) -> None:
    alias = OWN_FACE.split("~")[-1].lstrip("@")
    st = hw.compile.documents.statuses(alias=alias)
    LOG["compile_statuses"] = len(st)
    assert st
    one = hw.compile.documents.status(st[0].id)
    assert one.id == st[0].id
    assert isinstance(one.status, str)


def test_runs_the_state_loop(hw: Headwaters, rec: Recorder) -> None:
    s = hw.states.create(goal="Find why churn jumped in October")
    STATE["id"] = s.id
    assert s.id.startswith("fs_")
    assert s.goal is not None and s.goal.object == "state.reply"

    added = hw.states.items.add(
        s.id,
        [
            {"key": "processor move broke renewals", "value": "Renewals failed after the card processor changed", "or": "goal"},
            {"key": "pricing change scared renewals", "value": "The October price rise put people off renewing", "or": "goal"},
        ],
    )
    assert [i.key for i in added.items or []] == ["processor move broke renewals", "pricing change scared renewals"]

    with pytest.raises(HeadwatersError) as ei:
        hw.states.items.add(s.id, {"key": "goal", "value": "again"})
    assert ei.value.status == 409
    LOG["duplicate_refusal"] = {"status": ei.value.status, "message": ei.value.message}

    # all or none: the second item's parent does not exist, so the first is not written either
    with pytest.raises(HeadwatersError) as ei:
        hw.states.items.add(s.id, [{"key": "never written", "value": 1, "or": "goal"}, {"key": "orphan", "value": 1, "and": "no such premise"}])
    LOG["batch_refusal"] = {"status": ei.value.status, "message": ei.value.message}

    text = hw.states.items.get(s.id)
    assert text.object == "state.items"
    assert "processor move broke renewals" in (text.text or "")
    assert "never written" not in (text.text or "")
    js = hw.states.items.get(s.id, format="json")
    assert js.object == "list"
    assert any(i.type == "premise" and i.key == "processor move broke renewals" for i in js.data or [])

    hw.states.items.edit(s.id, "processor move broke renewals", {"description": "the card processor changed on Oct 1"})
    noted = hw.states.items.add(s.id, {"type": "message", "role": "assistant", "content": "started from the Python SDK smoke test", "about": "goal"})
    assert isinstance(noted.status_changes, list)

    # a key with a slash goes in the path, encoded
    hw.states.items.add(s.id, {"key": "renewals/annual", "value": "annual plans only", "and": "processor move broke renewals"})
    slashed = hw.states.items.edit(s.id, "renewals/annual", {"status": "verified", "evidence": "logs"})
    assert slashed.reading is not None and slashed.reading.key == "renewals/annual"

    # weighted edges: an or parent whose children's p do not sum to 1 is a warning, never a refusal
    weighted = hw.states.items.edit(s.id, "processor move broke renewals", {"p": 0.7, "why": "the dates line up"})
    LOG["weighted_warnings"] = weighted.warnings
    assert weighted.warnings
    hw.states.items.edit(s.id, "pricing change scared renewals", {"p": 0.3, "on": [{"key": "processor move broke renewals", "p": 0.5}], "touches": ["billing"]})
    assert "started from the Python SDK smoke test" in hw.states.items.text(s.id, key="goal", up=True)

    claim = hw.states.claim(s.id, key="processor move broke renewals", author="sdk-py-smoke", ttl_seconds=60)
    assert claim.object == "state.reply"
    hw.states.release(s.id, key="processor move broke renewals", author="sdk-py-smoke")
    hw.states.claim(s.id, key="processor move broke renewals", author="sdk-py-smoke", ttl_seconds=60)
    released = hw.states.release_all(s.id, author="sdk-py-smoke")
    LOG["release_all"] = released.released
    assert released.object == "state.reply"

    opts = hw.maestro.choices(face=FACE_A, state_id=s.id, question="What to check first?", max_choices=3)
    LOG["choices"] = [o.model_dump() for o in opts.choices or []]
    assert opts.choices and (opts.choices_item or "").startswith("cho_")
    # the wiring: the choices were sent the state's text, never its id, as the face
    sent = body_of(rec, "/v1/choices")
    assert "state_id" not in sent and "processor move broke renewals" in sent["state"] and sent["model"] == f"{FACE_A}:maestro-1"

    pick = hw.maestro.decide(face=FACE_B, state_id=s.id, options=opts.choices or [], depends_on=[opts.choices_item or ""])
    LOG["decision"] = [a.model_dump() for a in pick.answers or []]
    LOG["decision_items"] = pick.decision_items
    assert pick.answers and pick.decision_items and pick.decision_items[0].startswith("dec_")
    sent = body_of(rec, "/v1/decisions")
    assert "state_id" not in sent and "processor move broke renewals" in sent["input"]
    assert [c["value"] for c in sent["questions"][0]["choices"]] == [o.name for o in opts.choices or []]

    written = hw.states.items.get(s.id, format="json")
    assert any(i.type == "decision" and i.id == pick.decision_items[0] for i in written.data or [])
    assert any(i.type == "choices" and i.id == opts.choices_item for i in written.data or [])

    history = list(hw.states.history(s.id, limit=5))
    LOG["history"] = len(history)
    assert history

    assert hw.states.synopsis(s.id)
    hw.states.items.delete(s.id, "pricing change scared renewals")
    assert "pricing change scared renewals" not in hw.states.items.text(s.id)


def test_streams_one_chat(hw: Headwaters, rec: Recorder) -> None:
    model = CHAT_MODEL
    if not model:
        chat = [m for m in hw.models.list(kind="chat").data if m.input_cost_per_million_tokens is not None]
        cheapest = min(chat, key=lambda m: (m.input_cost_per_million_tokens or 0) + (getattr(m, "output_cost_per_million_tokens", 0) or 0))
        model = f"{CHAT_FACE}:maestro-1/{cheapest.id}"
    LOG["chat_model"] = model
    chunks = 0
    text = ""
    with hw.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": "In one short sentence: what would you cook for six on a budget?"}],
        max_tokens=80,
        stream=True,
    ) as stream:
        for c in stream:
            chunks += 1
            if c.choices:
                text += c.choices[0].delta.content or ""
    LOG["chat"] = {"chunks": chunks, "text": text}
    assert chunks > 1
    assert text.strip()
    sent = body_of(rec, "/v1/chat/completions")
    assert sent["stream"] is True


def test_the_async_client_reads_the_same(rec: Recorder) -> None:
    async def go() -> tuple[int, str]:
        async with AsyncHeadwaters(api_key=KEY, base_url=BASE_URL, http_client=httpx.AsyncClient(transport=ARecording(rec))) as ahw:
            models = await ahw.models.list(kind="decision")
            assert STATE["id"]
            return len(models.data), await ahw.states.items.text(STATE["id"])

    n, text = asyncio.run(go())
    assert n > 0
    assert "processor move broke renewals" in text


def test_closes_the_state(hw: Headwaters, rec: Recorder) -> None:
    sid = STATE["id"]
    assert sid
    gone = hw.states.delete(sid)
    assert gone.deleted is True
    try:
        hw.states.items.add(sid, {"key": "after close", "value": "x"})
        LOG["after_close"] = "accepted"
    except HeadwatersError as e:
        LOG["after_close"] = {"status": e.status, "message": e.message}
    STATE["id"] = None
    after = hw.account.balance().balance_usd
    before = LOG.get("balance_before")
    LOG["spent_usd"] = round(before - after, 6) if isinstance(before, (int, float)) else None
    LOG["files"] = [p.name for p in rec.files]
    (OUT / "summary.json").write_text(json.dumps(LOG, indent=2, default=str))
    assert LOG["spent_usd"] is None or LOG["spent_usd"] < 0.10


@pytest.fixture(scope="module", autouse=True)
def _cleanup(hw: Headwaters) -> Iterator[None]:
    yield
    if STATE["id"]:
        try:
            hw.states.delete(STATE["id"])
        except HeadwatersError:
            pass
