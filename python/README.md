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
hw.states.items.add(s.id, [
    {"key": "processor move broke renewals", "value": "Renewals failed after the card processor changed", "or": "goal"},
])
print(hw.states.items.text(s.id))

opts = hw.maestro.choices(face="@seed~product-manager", causal_state={"id": s.id, "graph": True}, question="What to check first?")
pick = hw.maestro.decide(face="@seed~senior-software-engineer", causal_state={"id": s.id, "graph": True}, options=opts.choices or [])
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
        print(await hw.states.items.text(s.id))
        await hw.states.delete(s.id)

asyncio.run(main())
```

`api_key` defaults to the `HEADWATERS_API_KEY` environment variable, and `base_url` to `HEADWATERS_BASE_URL`, where they are set. Every method of the async client is the sync one's, awaited.

## States

A state is where your agent keeps its work, on the server. It has one resource, `items`: trees of premises, each tree a proof, and the messages, decisions and choices written beside them. A premise is named by its key and has at most one parent; one with no parent is a root of its own. The writes and reads are free; `choices` and `rank` call a face and are billed per call.

An item is a dict, because some of its keys (`and`, `or`, `await`) are Python keywords.

```python
s = hw.states.create()                                     # or goal="...", name="...", description="..."
hw.states.items.add(s.id, {"key": "the dinner is planned", "value": "A dinner for six", "kind": "goal"})
hw.states.items.add(s.id, [                                # up to 20 in one write, all or none
    {"key": "the guests", "value": "Six, one vegan", "kind": "fact", "said": "Six of us, one vegan.", "and": "the dinner is planned"},
    {"key": "the menu", "value": "What to cook", "and": "the dinner is planned"},
    {"key": "pasta", "value": "Pasta primavera", "or": "the menu", "p": 0.6, "why": "easy to make vegan", "note": "the guests asked for it"},
    {"key": "curry", "value": "A vegetable curry", "or": "the menu", "p": 0.4},
    {"key": "each dish is vegan", "value": "Passes if no dish has animal products", "kind": "test", "and": "the menu", "reads": ["the guests"]},
])
hw.states.items.add(s.id, {"type": "message", "role": "assistant", "content": "Saturday works best", "about": "the dinner is planned"})
hw.states.items.add(s.id, {"type": "decision", "question": "Which dish?", "options": ["pasta", "curry"], "chosen": "pasta",
                           "p": {"pasta": 0.7, "curry": 0.3}, "depends_on": ["the guests"]})
hw.states.items.edit(s.id, "each dish is vegan", {"status": "verified", "note": "checked each recipe"})
hw.states.items.delete(s.id, "curry")

hw.states.items.get(s.id)                                  # text; format="context" | "json" | "problog" | "dot"
hw.states.items.get(s.id, key="the menu", depth=1, format="json")   # one branch; up=True for the path down to it
hw.states.items.text(s.id)                                 # the outline, for a person
hw.states.items.context(s.id, key="the menu", up=True)    # the outline a model was sent before causal states
hw.states.get(s.id, keys=["the menu"], log=True, limit=20)  # parts: graph, log, query, keys, synopsis; at: as it stood after an entry
hw.states.input(s.id, keys=["the menu"])                   # the exact text a model reads for those parts
hw.states.synopsis(s.id)
hw.states.claim(s.id, key="the dinner is planned", author="planner", ttl_seconds=600)
hw.states.release(s.id, key="the dinner is planned", author="planner")
hw.states.release_all(s.id, author="planner")              # every claim the author holds

hw.states.update(s.id, name="Dinner party", description="Planning a dinner for six")   # "" clears one
hw.states.list(q="dinner friday").page()                  # your states, newest first; q: every word, name first
for state in hw.states.list(limit=20):                    # every state, page after page
    print(state.id, state.name)
hw.states.fork(s.id, name="Dinner, plan B")

hw.states.choices(s.id, "the menu", face="@seed~editor", rank=True)          # billed
hw.states.rank(s.id, "the menu", face="@seed~editor")                        # billed

for h in hw.states.history(s.id):                         # every write, in order, read only
    print(h.id)
hw.states.delete(s.id)
```

`choices` and `rank` are bounded: they stop before the 201st model call (`max_calls`, default 200; `None` for no limit), and before any call once `max_tokens` is reached, when you set it. A refusal part way, the budget's own included (`code="budget_exceeded"`), is raised as a `HeadwatersError` whose `spent` is a `LoopResult` of what was done and spent until then (`steps`, `calls`, `usage`). What was written stays in the state. Each also takes `options=`, sent on every request it makes.

```python
try:
    hw.states.choices(s.id, "the menu", face="@seed~editor", rank=True, max_calls=50)
except HeadwatersError as err:
    print(err.code, err.spent and err.spent.calls, err.spent and err.spent.usage)
```

An item is a `premise`, a `message` (`role` user for a user's words, assistant for an agent's note, linked to premises by `about`), a `decision` the client made (it gets a `dec_...` id) or a `choices` record (a `cho_...` id, and an `opt_...` id for each option). With no `type`, an item with `content` and no `key` is a message, anything else a premise. Only premises are edited or deleted: the others are records. `p`, `decision` and `why` weigh the edge from a premise's parent: under an `and` parent its importance, under an `or` parent its probability. A decision's `depends_on` names what it rests on: when one of those is invalidated, so is the decision. Every write takes `"author"`, who writes it, as a claim names it (`author=` on `choices`, `rank`, `claim` and `delete`). In `items.edit`, a field set to `None` is sent as null, which clears it (`touches`, `complete`).

A premise takes `kind` (`goal`, `condition`, `fact` or `test`; a fact is stated by an authority, with their words in `said`), `needs` (`{"and": [...]}`, `{"or": [...]}`, or the same as text, `'"a" & ("b" | "c")'`), a test's `reads`, `context` (what it was written from: `{"id"}` for a log item, `{"type": "note", "text"}` for free text) and `note` (free text, kept in its context as a note); an edit takes `complete` and a new `key`. `await` is `authority`, `environment`, a test's key or `none`. The older names still work and are sent under the new ones: `"as"` and `as_=` (author), `"role"` (kind), `human` (authority), a plain string in `context`; a claim's `agent=` is sent as `author`. Its status is `verified`, `refuted` or `open`. A decision written with `"gate": True` is the client's own bookkeeping: it stays in the log, and a model that reads the log is never shown it. A key of only dots, or with `[[` or `]]`, is refused before any request.

`choices` and `rank` name the state as each model call's causal state (the premises the call is about and what relates to them, or the `parts` you pass), and the server writes what the face proposed and decided into its log; the loop writes the candidates and each candidate's `p`, by `author`. `choices` is a cheap, fast brainstorm of competing approaches; `rank` asks which candidate, if it works, settles the premise on its own and is most likely to work. A proposal whose key is already a premise elsewhere in the state, or that a decision finds is the same condition as one, is not written (a premise has one parent); that yes or no check is asked with the text a model reads for its keys (`states.input`) and written with `gate: true`.

Refining a goal is yours: write its sub-goals (`and`) or candidates (`or`) with `states.items.add`, check the split with a decide question from a face (`maestro.decide`), and mark the goal `complete` when you judge its children are enough. The skill says how.

A write answers a `StateReply` (`object="state.reply"`, `text`, ...), where `text` is the result and the trees' last lines. A premise write answers `reading` (the premise as it reads now: `key`, `value`, `kind`, `status`, `needs`, `reads`, `complete`, `was`, `reopened`, `context`), and an add of several `readings`; an add also answers `items` (each record written with its id and `author`). Both answer `status_changes` (every status the write moved, each `{type, key | id, from, to, because}`, an invalidation spreading along the edges) and, when there is one, `warnings` (such as an `or` parent's children's `p` not summing to 1; never a refusal). A refusal (a key that exists, a branch another agent holds, a batch with one bad item) is raised as a `HeadwatersError` whose `body` is the server's reply.

Pass `agent=` to the client to name the agent writing: it goes on every request as `X-Headwaters-Agent`, the author of what a call writes to a state (a model call that names a causal state included), a claim records it, and `hw.states.release_all(id)` releases every claim it holds.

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

With `causal_state`, the face reads the parts of a state you name beside its own input: any mix of `graph`, `log`, `query`, `keys` and `synopsis`. An id with no part is refused before any request. The server writes what the call produced into the state's log: `choices` gives the choices item's id (`choices_item`) and an `id` on each option, `decide` the id of each decision written (`decision_items`, in question order, each resting on `depends_on`), and both report what was read on `causal_state`. `state_id` with `premise` is short for `causal_state={"id": state_id, "keys": [premise]}`. `decide` with `state_id` and `rank=key` ranks an OR premise's candidates and writes each one's `p`. `systemone` takes the questions keyed by id.

```python
opts = hw.maestro.choices(face="@seed~product-manager", causal_state={"id": s.id, "keys": ["the menu"]}, question="What to check first?")
hw.maestro.decide(face="@seed~senior-software-engineer", causal_state={"id": s.id, "keys": ["the menu"], "log": True},
                  options=opts.choices or [], depends_on=[opts.choices_item or ""])
hw.maestro.decide(face="@seed~editor", state_id=s.id, rank="the menu")
hw.maestro.systemone(face="@seed~editor", causal_state={"id": s.id, "synopsis": True}, questions={"go": {"type": "noul", "instructions": "Ready to cook?"}})
```

## Chat

The chat endpoints take and return the formats you already use, and every keyword you pass is sent in the body as it is, the Headwaters-only ones included (`profile_placement`, `register`, ...).

`model` is the face over the chat model that writes the answer: `@owner~face:maestro-1/<chat model>`, with the chat model from `hw.models.list(kind="chat")`.

`causal_state={"id": ..., <parts>}` has the face read those parts of a state, and the answer is written into its log, so send only the new messages. What was read is on the answer's `causal_state`, and on a stream's `causal_state`. A stream stopped part way writes nothing.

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
