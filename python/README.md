# headwaters-ai

The Headwaters Python SDK. Call Headwaters from your app or agent with typed methods: states, Maestro, chat, faces, compiling, models, your account and API keys.

- A sync client, `Headwaters`, and an async one, `AsyncHeadwaters`, with the same methods.
- Python 3.9 and later, on `httpx` and `pydantic` v2. Typed: `mypy --strict` passes on it.

```bash
pip install headwaters-ai
```

The import name is `headwaters_ai`.

## Quickstart

```python
from headwaters_ai import Headwaters

hw = Headwaters()  # the key from HEADWATERS_API_KEY; base_url defaults to https://api.headwaters.ai/v1

s = hw.states.create(goal="Find why churn jumped in October")
hw.states.premises.add(s.id, [
    {"key": "processor move broke renewals", "value": "Renewals failed after the card processor changed", "or": "goal"},
])
proof = hw.states.proof(s.id)
print(proof.text)

opts = hw.maestro.choices(face="@seed~product-manager", state_id=s.id, question="What to check first?")
pick = hw.maestro.decide(face="@seed~senior-software-engineer", state_id=s.id, options=opts.choices or [])
print(pick.answers)

hw.states.delete(s.id)
```

The same, async:

```python
import asyncio
from headwaters_ai import AsyncHeadwaters

async def main() -> None:
    async with AsyncHeadwaters() as hw:
        s = await hw.states.create(goal="Find why churn jumped in October")
        print((await hw.states.proof(s.id)).text)
        await hw.states.delete(s.id)

asyncio.run(main())
```

`api_key` defaults to the `HEADWATERS_API_KEY` environment variable, and `base_url` to `HEADWATERS_BASE_URL`, where they are set. Every method of the async client is the sync one's, awaited.

## States

A state is the proof in progress your agent builds, kept on the server: goals, their refinement, tests and claims. Every node is a premise, named by its key. The writes and reads are free; `refine`, `choices` and `rank` call a face and are billed per call.

A premise is a dict, because some of its keys (`and`, `or`, `as`, `await`) are Python keywords. Where a method takes one of those as an argument, it is spelled with a trailing underscore (`as_`).

```python
s = hw.states.create()                                     # or goal="...", model="@owner~face", name="...", description="...", causes_visible=False
hw.states.premises.add(s.id, {"key": "the dinner is planned", "value": "A dinner for six", "role": "goal"})
hw.states.premises.add(s.id, {"key": "the guests", "value": "Six, one vegan", "and": "the dinner is planned"})
hw.states.premises.add(s.id, {"key": "the menu", "value": "What to cook", "and": "the dinner is planned"})
hw.states.premises.add(s.id, {"key": "pasta", "or": "the menu", "p": 0.6, "why": "easy to make vegan", "on": ["the guests"]})
hw.states.premises.add(s.id, {"key": "curry", "or": "the menu", "p": 0.4, "on": [{"key": "the guests", "p": 0.8}]})
hw.states.premises.edit(s.id, {"key": "the guests", "status": "verified", "evidence": "confirmed by email"})
hw.states.premises.edit(s.id, {"key": "the dinner is planned", "note": "Saturday works best"})
hw.states.premises.delete(s.id, "curry")
hw.states.premises.get(s.id, "the dinner is planned", depth=2)

hw.states.proof(s.id)                                      # text; format="json" | "problog" | "dot"
hw.states.synopsis(s.id)
hw.states.claim(s.id, key="the dinner is planned", agent="planner", ttl_seconds=600)
hw.states.release(s.id, key="the dinner is planned", agent="planner")
hw.states.release_all(s.id, agent="planner")               # every claim the agent holds

hw.states.update(s.id, name="Dinner party", description="Planning a dinner for six")   # "" clears one
hw.states.list(q="dinner friday").page()                  # your states, newest first; q: every word, name first
for state in hw.states.list(limit=20):                    # every state, page after page
    print(state.id, state.name)

hw.states.refine(s.id, "the dinner is planned", face="@seed~editor")           # billed
hw.states.choices(s.id, "the menu", face="@seed~editor", rank=True)          # billed
hw.states.rank(s.id, "the menu", face="@seed~editor")                        # billed

for item in hw.states.items(s.id):                        # the history, read only
    print(item.id)
hw.states.delete(s.id)
```

`refine`, `choices` and `rank` are bounded: they stop before the 201st model call (`max_calls`, default 200; `None` for no limit), and before any call once `max_tokens` is reached, when you set it. `recursive=True` with `depth=None` still stops there. A refusal part way, the budget's own included (`code="budget_exceeded"`), is raised as a `HeadwatersError` whose `spent` is a `RefineResult` of what was done and spent until then (`steps`, `calls`, `usage`, `tree`). What was written stays in the state. Each also takes `options=`, sent on every request it makes.

```python
try:
    hw.states.refine(s.id, "the dinner is planned", face="@seed~editor", recursive=True, max_calls=50)
except HeadwatersError as err:
    print(err.code, err.spent and err.spent.calls, err.spent and err.spent.usage)
```

A state is written only through its premises. `p`, `decision` and `why` weigh the edge from a premise's parent: under an `and` parent its importance, under an `or` parent its probability. An input in `on` is a key, or `{"key", "p", "decision", "why"}`. In `premises.edit`, a field set to `None` is sent as null, which clears it (`role`, `origin`, `touches`).

A write answers a `StateReply` (`object="state.reply"`, `text`, ...), where `text` is the result and the proof's last line. A premise add or edit also answers `status_changes` (every status the write moved, an invalidation spreading along the edges), `decisions_made_under_old_values` (earlier decisions made while a value it changes held another; nothing is decided again) and, when there is one, `warnings` (such as an `or` parent's children's `p` not summing to 1; never a refusal). A refusal (a key that exists, a branch another agent holds) is raised as a `HeadwatersError` whose `body` is the server's reply.

Pass `agent=` to the client to name the agent writing: it goes on every state request as `X-Headwaters-Agent`, a claim records it, and `hw.states.release_all(id)` releases every claim it holds.

## Maestro

```python
hw.maestro.model("editor", owner="seed", decoder="jev-latest")  # '@seed~editor:maestro-1/jev-latest'
hw.maestro.composite(["@username~alice", "@username~bob"])                          # '(@username~alice | @username~bob)'

hw.maestro.choices(face="@username~alice", state="A colleague asks you to sign a grant you have not read.")
hw.maestro.decide(
    face="@username~alice",
    input="A colleague asks you to sign a grant you have not read, due in an hour.",
    questions=[{"type": "predicate", "name": "signs", "instructions": "Does the speaker sign?"}],
)
```

`face` is a face (`@alice`, `@owner~alice`), a composite, or a full model string. `decide` runs on `jev-latest` unless you name another `decoder`. Its `options` are the options to pick between, so its per-request overrides are `request_options=`.

## Chat

The chat endpoints take and return the formats you already use, and every keyword you pass is sent in the body as it is, the Headwaters-only ones included (`profile_placement`, `register`, ...).

`model` is the face over the chat model that writes the answer: `@owner~face:maestro-1/<chat model>`, with the chat model from `hw.models.list(kind="chat")`.

```python
model = hw.maestro.model("editor", owner="seed", decoder=chat_model)
reply = hw.chat.completions.create(
    model=model,
    messages=[{"role": "user", "content": "What would you cook for six on a budget?"}],
)
print(reply.choices[0].message.content)

with hw.chat.completions.create(model=model, messages=messages, stream=True) as stream:
    for chunk in stream:
        print(chunk.choices[0].delta.content or "", end="")

hw.responses.create(model=model, input="Hello")                                          # the Responses format
hw.messages.create(model=model, max_tokens=200, messages=[{"role": "user", "content": "Hello"}])  # the Messages format
```

On the async client the stream is iterated with `async for`. A refusal that arrives after the stream has started is raised from the loop as a `HeadwatersError`. `stream.events()` gives each event unparsed, with its name, for the formats that name them.

## Faces and compiling

```python
for face in hw.faces.list(for_="pricing a SaaS plan", sort="fit"):   # `for` is a keyword: for_
    print(face.alias)
page = hw.faces.list(limit=20).page()     # one page: data, has_more, next_cursor

hw.faces.get("editor", owner="seed")
hw.faces.create({"name": "Ada", "alias": "ada"})
hw.faces.edit("ada", {"description": "A careful reviewer"})
hw.faces.neighbors("ada", k=5)
hw.faces.stats()
hw.faces.diff(["ada", "bob"])
hw.faces.upload("ada", open("essay.txt", "rb"), type="document")
hw.faces.lock("ada")

doc = hw.compile.documents.create({"alias": "ada", "label": "essay", "content": text})
hw.compile.documents.make(doc.document_id)                  # rush=True starts it now, at the rush rate
hw.compile.documents.wait_until_done(doc.document_id, on_progress=lambda p: print(p.status, p.progress))
hw.compile.documents.status(doc.document_id)
hw.compile.documents.pause(doc.document_id)
hw.compile.documents.reset(doc.document_id)
# hw.compile.threads has the same methods, plus message() and set_messages()
```

A list that pages is a pager: iterate it for every item on every page, call `.page()` for the first page, or `.all()` for a list. On the async client, `await hw.faces.list()` is the first page too.

Bodies the schema types take the generated model or a plain dict: `hw.faces.create(FaceCreateParams(name="Ada", alias="ada"))` sends the same as the dict above.

`wait_until_done` reads the status with a growing wait, in seconds. It raises `CompileStopped` when a compile fails with no retries left or is paused, and `CompileWaitTimeout` when the wait runs out; the compile goes on either way.

## Models, account and keys

```python
hw.models.list(kind="decision")
hw.account.me()
hw.account.state()
hw.account.balance()
hw.account.usage(group_by="date")                         # or face_id, face, api_key_id, llm_model; filter with face_id= or face=

hw.keys.list()                                    # login token only
hw.keys.create({"name": "ci", "budget_usd": 5})
hw.keys.edit(key_id, {"name": "ci-2"})
hw.keys.revoke(key_id)
```

`keys.*`, `faces.delete`, `faces.share` and `faces.publish` need a login token, not an API key. Pass the login token as `api_key` to call them. Billing changes (cards, top-ups, plans) are in the dashboard and the CLI, `hwai`.

## Errors

Every refusal is a `HeadwatersError`:

```python
from headwaters_ai import HeadwatersError

try:
    hw.compile.documents.make(doc_id, rush=True)
except HeadwatersError as err:
    err.status       # the HTTP status; 0 when the API could not be reached
    err.code         # the server's error code, when it named one
    err.message      # the server's sentence
    err.hint         # what to do, for refusals that hinge on the account (credit, allowance, rate limit)
    err.retry_after  # seconds, when the server named a wait
    err.body         # the refusal as the server sent it
```

A long model call is held open by the server, which answers 200 at once and writes the result when it is done. If it fails after that, the refusal arrives in the body; it is raised with its real status, never returned as an answer.

An answer that does not match the published schema is still returned, unchecked, with a warning on the `headwaters_ai` logger.

## Options

```python
Headwaters(
    api_key=...,              # default: HEADWATERS_API_KEY
    base_url=...,             # default: HEADWATERS_BASE_URL, or https://api.headwaters.ai/v1
    timeout=600.0,            # seconds; a held model call can take up to five minutes
    max_retries=2,            # network errors and 5xx
    default_headers={},       # sent with every request
    agent=None,               # the agent writing to states
    http_client=None,         # your own httpx.Client (httpx.AsyncClient for AsyncHeadwaters)
)
```

Every method also takes `options={"timeout": ..., "max_retries": ..., "headers": {...}}`. Close the client with `close()`, or use it in a `with` block.

`timeout` is one deadline for the whole request: every attempt, every wait between them and the reading of the answer. The spaces the server sends while it holds a long call open do not extend it, and a wait the server asks for that would pass it is not sat out: the request is given up on at once. `options={"timeout": None}` is no limit. For a stream, the deadline is for the answer to begin; while the stream is read, what was left of it is the longest silence allowed between two chunks. Redirects are never followed.

Retries:

- A GET, PUT or DELETE is retried on a network error or a 5xx, up to `max_retries`, with a growing wait.
- A POST or PATCH is retried only when the server says it is safe: a 503 that names a wait in `Retry-After`, sent before any work.
- A 429 from the per-minute rate limit is waited out once, for the server's `Retry-After` up to 60 seconds, then asked again. A 429 for a used allowance is not waited: it lasts until the allowance resets.

The API key is kept out of sight: it is not in the client's `repr`, its attributes, any error or its traceback, and it cannot be pickled.

## Types

Response and request models come from the API's published schema (`headwaters_ai/_generated/models.py`, made by `python scripts/gen.py`), and CI fails when the two disagree. Where the schema leaves a body open (states, choices, chat), the types are written by hand from what the routes take, in `headwaters_ai.types`. Every model keeps the fields it does not name, so a field added to the API passes through.

## Development

The Python SDK lives in `python/` of [Headwaters-AI/sdk](https://github.com/Headwaters-AI/sdk). From there:

```bash
cd python
pip install -e '.[dev]'
pytest                                  # unit tests, sync and async
mypy                                    # --strict, on the package and on this README's examples
python scripts/gen.py                   # regenerate the models from the live schema
python scripts/gen.py --check           # fail if they differ
python scripts/unasync.py               # write the sync client from the async one
python scripts/unasync.py --check       # fail if they differ
python scripts/pack_test.py             # build, then install the wheel into fresh environments
HEADWATERS_API_KEY=... HEADWATERS_LIVE=1 pytest tests/test_live.py   # the live smoke test; saves each exchange under python/out/live/
```

The async client in `src/headwaters_ai/_async/` is the source; the sync one in `_sync/` is written from it.

Releases come from `publish-python.yml`, run by a GitHub release tagged `py-vX.Y.Z`; nobody uploads by hand.

## Licence

MIT
