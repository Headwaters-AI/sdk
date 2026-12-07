"""The README's examples, checked by mypy --strict. Never run: types only.

A line marked ``# type: ignore[...]`` must be an error: mypy's strict mode
fails on an ignore that is not needed, so each one proves a wrong call is caught.
"""

from __future__ import annotations

from typing import Any

from headwaters_ai import AsyncHeadwaters, AsyncStream, CompileProgress, Headwaters, HeadwatersError, Stream
from headwaters_ai.types import (
    ChatCompletion,
    ChatCompletionChunk,
    Face,
    FaceCreateParams,
    StateProof,
    StateReply,
)


def sync_example(text: str, chat_model: str, doc_id: str, key_id: str) -> None:
    hw = Headwaters()

    s = hw.states.create(goal="Find why churn jumped in October")
    hw.states.premises.add(
        s.id,
        [{"key": "processor move broke renewals", "value": "Renewals failed after the card processor changed", "or": "goal"}],
    )
    named = hw.states.update(s.id, name="Churn in October", description="Why renewals fell")
    found = hw.states.list(q="churn october").page()
    first_name: str | None = found.data[0].name if found.data else None
    for each in hw.states.list():
        print(each.id)
    print(named, first_name)
    proof: StateProof = hw.states.proof(s.id)
    t: str | None = proof.text
    opts = hw.maestro.choices(face="@seed~product-manager", state_id=s.id, question="What to check first?")
    pick = hw.maestro.decide(face="@seed~senior-software-engineer", state_id=s.id, options=opts.choices or [])
    answers = pick.answers
    hw.states.delete(s.id)

    # states
    hw.states.premises.add(s.id, {"key": "the dinner is planned", "value": "A dinner for six", "role": "goal"})
    one: StateReply = hw.states.premises.add(s.id, {"key": "the guests", "value": "Six, one vegan", "and": "the dinner is planned"})
    many: list[StateReply] = hw.states.premises.add(s.id, [{"key": "b"}, {"key": "c"}])
    hw.states.premises.edit(s.id, {"key": "the guests", "status": "verified", "evidence": "confirmed by email"})
    hw.states.premises.delete(s.id, "the guests")
    hw.states.premises.get(s.id, "the dinner is planned", depth=2)
    hw.states.proof(s.id, format="json")
    hw.states.synopsis(s.id)
    hw.states.premises.edit(s.id, {"key": "the dinner is planned", "note": "Saturday works best"})
    w: StateReply = hw.states.premises.add(s.id, {"key": "d", "or": "goal", "p": 0.5, "decision": "dec_1", "why": "w", "on": ["a", {"key": "b", "p": 0.2}], "touches": ["repo"]})
    moved: list[dict[str, Any]] | None = w.status_changes
    warned: list[str] | None = w.warnings
    hw.states.premises.edit(s.id, {"key": "d", "role": None, "origin": None, "touches": None})
    hw.states.claim(s.id, key="the dinner is planned", agent="planner", ttl_seconds=600)
    hw.states.release(s.id, key="the dinner is planned", agent="planner")
    hw.states.release_all(s.id, agent="planner")
    r = hw.states.refine(s.id, "the dinner is planned", face="@editor")
    lines: list[str] = r.result
    hw.states.choices(s.id, "the menu", face="@editor", rank=True)
    hw.states.rank(s.id, "the menu", face="@editor")
    hw.states.refine(s.id, "k", face="@cook", recursive=True, depth=None, max_calls=50, max_tokens=100_000, options={"timeout": 30})
    hw.states.choices(s.id, "k", face="@cook", max_calls=None)
    hw.states.rank(s.id, "k", face="@cook", max_calls=5, options={"max_retries": 0})
    for item in hw.states.items(s.id):
        item_id: str = item.id

    # maestro
    m: str = hw.maestro.model("editor", owner="seed", decoder="jev-latest")
    c: str = hw.maestro.composite(["@alice", "@bob"])
    hw.maestro.decide(
        face="@alice",
        input="A colleague asks you to sign a grant you have not read, due in an hour.",
        questions=[{"type": "predicate", "name": "signs", "instructions": "Does the speaker sign?"}],
    )

    # chat
    model = hw.maestro.model("editor", owner="seed", decoder=chat_model)
    reply: ChatCompletion = hw.chat.completions.create(model=model, messages=[{"role": "user", "content": "What would you cook for six on a budget?"}])
    content = reply.choices[0].message.content
    stream: Stream[ChatCompletionChunk] = hw.chat.completions.create(model=model, messages=[{"role": "user", "content": "hi"}], stream=True)
    with stream:
        for chunk in stream:
            piece: str | None = chunk.choices[0].delta.content
    hw.responses.create(model=model, input="Hello")
    hw.messages.create(model=model, max_tokens=200, messages=[{"role": "user", "content": "Hello"}])

    # faces and compiling
    for face in hw.faces.list(for_="pricing a SaaS plan", sort="fit"):
        f: Face = face
    page = hw.faces.list(limit=20).page()
    first: Face | None = page.data[0] if page.data else None
    hw.faces.get("editor", owner="seed")
    hw.faces.create({"name": "Ada", "alias": "ada"})
    hw.faces.create(FaceCreateParams(name="Ada", alias="ada"))
    hw.faces.edit("ada", {"description": "A careful reviewer"})
    hw.faces.neighbors("ada", k=5)
    hw.faces.stats()
    hw.faces.diff(["ada", "bob"])
    with open("essay.txt", "rb") as fh:
        hw.faces.upload("ada", fh, type="document")
    hw.faces.lock("ada")
    doc = hw.compile.documents.create({"alias": "ada", "label": "essay", "content": text})

    def show(p: CompileProgress) -> None:
        print(p.status, p.progress)

    hw.compile.documents.make(doc.document_id)
    st = hw.compile.documents.wait_until_done(doc.document_id, on_progress=show)
    status: str = st.status
    hw.compile.threads.make("th_1", rush=True)

    # models, account, keys
    hw.models.list(kind="decision")
    hw.account.me()
    hw.account.balance()
    hw.account.usage(group_by="date")
    hw.keys.create({"name": "ci", "budget_usd": 5})
    hw.keys.revoke(key_id)

    # errors
    try:
        hw.compile.documents.make(doc_id, rush=True)
    except HeadwatersError as err:
        n: int = err.status
        code: str | None = err.code
        hint: str | None = err.hint
        after: int | None = err.retry_after

    # wrong calls are caught
    hw.states.premises.add(s.id, {"value": "x"})  # type: ignore[call-overload]
    hw.states.premises.add(s.id, {"key": "x", "role": "fact"})  # type: ignore[call-overload]
    hw.chat.completions.create(model="m")  # type: ignore[call-overload]
    hw.states.proof(s.id, format="pdf")  # type: ignore[arg-type]
    hw.maestro.choices(state="x")  # type: ignore[call-arg]
    hw.faces.import_("ada", {"url": "https://example.com/a"})  # type: ignore[attr-defined]
    hw.faces.neighbors("ada", component="x")  # type: ignore[call-arg]
    FaceCreateParams(alias="x")  # type: ignore[call-arg]
    hw.close()

    del t, answers, one, many, lines, item_id, m, c, content, piece, f, first, status, n, code, hint, after


async def async_example() -> None:
    async with AsyncHeadwaters() as hw:
        s = await hw.states.create(goal="Find why churn jumped in October")
        proof: StateProof = await hw.states.proof(s.id)
        many: list[StateReply] = await hw.states.premises.add(s.id, [{"key": "b"}, {"key": "c"}])
        page = await hw.faces.list()
        first_page = await hw.faces.list().page()
        async for face in hw.faces.list():
            f: Face = face
        stream: AsyncStream[ChatCompletionChunk] = await hw.chat.completions.create(
            model="@seed~editor:maestro-1/chat", messages=[{"role": "user", "content": "hi"}], stream=True
        )
        async with stream:
            async for chunk in stream:
                piece: str | None = chunk.choices[0].delta.content
        await hw.states.delete(s.id)
        del proof, many, page, first_page, f, piece
