# @headwaters-ai/sdk

The Headwaters TypeScript SDK. Call Headwaters from your app or agent with typed methods: states, Maestro, faces, compiling, models, your account and API keys.

- ESM and CommonJS, with types.
- Node 18 and later, and edge runtimes: it uses `fetch` and web streams only.
- No runtime dependencies.

```bash
npm install @headwaters-ai/sdk
```

## Quickstart

```ts
import {Headwaters} from '@headwaters-ai/sdk'

const hw = new Headwaters({apiKey: process.env.HEADWATERS_API_KEY}) // baseURL defaults to https://api.headwaters.ai/v1

const s = await hw.states.create({goal: 'Find why churn jumped in October'})
await hw.states.items.add(s.id, [
  {key: 'processor move broke renewals', value: 'Renewals failed after the card processor changed', or: 'goal'},
])
console.log(await hw.states.items.text(s.id))

const opts = await hw.maestro.choices({face: '@seed~product-manager', causalState: {id: s.id, graph: true}, question: 'What to check first?'})
const pick = await hw.maestro.decide({face: '@seed~senior-software-engineer', causalState: {id: s.id, graph: true}, options: opts.choices ?? []})
console.log(pick.answers)

await hw.states.delete(s.id)
```

`apiKey` defaults to the `HEADWATERS_API_KEY` environment variable, and `baseURL` to `HEADWATERS_BASE_URL`, where they are set.

## States

A state is where your agent keeps its work, on the server. It has one resource, `items`: trees of premises, each tree a proof, and the messages, decisions and choices written beside them. A premise is named by its key and has at most one parent; one with no parent is a root of its own. The writes and reads are free; `choices` and `rank` call a face and are billed per call.

```ts
const s = await hw.states.create()                         // or {goal: '...'}, {name: '...', description: '...'}
await hw.states.items.add(s.id, {key: 'the dinner is planned', value: 'A dinner for six', kind: 'goal'})
await hw.states.items.add(s.id, [                          // up to 20 in one write, all or none
  {key: 'the guests', value: 'Six, one vegan', kind: 'fact', said: 'Six of us, one vegan.', and: 'the dinner is planned'},
  {key: 'the menu', value: 'What to cook', and: 'the dinner is planned'},
  {key: 'pasta', value: 'Pasta primavera', or: 'the menu', p: 0.6, why: 'easy to make vegan', note: 'the guests asked for it'},
  {key: 'curry', value: 'A vegetable curry', or: 'the menu', p: 0.4},
  {key: 'each dish is vegan', value: 'Passes if no dish has animal products', kind: 'test', and: 'the menu', reads: ['the guests']},
])
await hw.states.items.add(s.id, {type: 'message', role: 'assistant', content: 'Saturday works best', about: 'the dinner is planned'})
await hw.states.items.add(s.id, {type: 'decision', question: 'Which dish?', options: ['pasta', 'curry'], chosen: 'pasta',
  p: {pasta: 0.7, curry: 0.3}, depends_on: ['the guests']})
await hw.states.items.edit(s.id, 'each dish is vegan', {status: 'verified', note: 'checked each recipe'})
await hw.states.items.delete(s.id, 'curry')

await hw.states.items.get(s.id)                            // text; {format: 'context' | 'json' | 'problog' | 'dot'}
await hw.states.items.get(s.id, {key: 'the menu', depth: 1, format: 'json'})   // one branch; {up: true} for the path down to it
await hw.states.items.text(s.id)                                              // the outline, for a person
await hw.states.items.context(s.id, {key: 'the menu', up: true})              // the outline a model was sent before causal states
await hw.states.get(s.id, {keys: ['the menu'], log: true, limit: 20})        // parts: graph, log, query, keys, synopsis; at: as it stood after an entry
await hw.states.input(s.id, {keys: ['the menu']})                            // the exact text a model reads for those parts
await hw.states.synopsis(s.id)
await hw.states.claim(s.id, {key: 'the dinner is planned', author: 'planner', ttl_seconds: 600})
await hw.states.release(s.id, {key: 'the dinner is planned', author: 'planner'})
await hw.states.releaseAll(s.id, {author: 'planner'})      // every claim the author holds

await hw.states.update(s.id, {name: 'Dinner party', description: 'Planning a dinner for six'}) // null or "" clears one
await hw.states.list({q: 'dinner friday'})                 // your states, newest first; q: every word, names first
for await (const state of hw.states.list({limit: 20})) console.log(state.id, state.name)   // every state
await hw.states.fork(s.id, {name: 'Dinner, plan B'})

await hw.states.choices(s.id, 'the menu', {face: '@seed~editor', rank: true})          // billed
await hw.states.rank(s.id, 'the menu', {face: '@seed~editor'})                         // billed

for await (const h of hw.states.history(s.id)) console.log(h.id)   // every write, in order, read only
await hw.states.delete(s.id)
```

`choices` and `rank` are bounded: they stop before the 201st model call (`maxCalls`, default 200; `Infinity` for no limit), and before any call once `maxTokens` is reached, when you set it. A refusal part way, the budget's own included (`code: 'budget_exceeded'`), is thrown as an `HwAPIError` whose `spent` says what was done and spent until then: `{steps, calls, usage}`. What was written stays in the state. Each also takes `{signal, timeout, maxRetries, headers}` as its last argument, for every request it sends.

```ts
const ctl = new AbortController()
try {
  await hw.states.choices(s.id, 'the menu', {face: '@seed~editor', rank: true, maxCalls: 50}, {signal: ctl.signal})
} catch (err) {
  if (err instanceof HwAPIError) console.log(err.code, err.spent?.calls, err.spent?.usage)
}
```

An item is a `premise`, a `message` (`role` user for a user's words, assistant for an agent's note, linked to premises by `about`), a `decision` the client made (it gets a `dec_...` id) or a `choices` record (a `cho_...` id, and an `opt_...` id for each option). With no `type`, an item with `content` and no `key` is a message, anything else a premise. Only premises are edited or deleted: the others are records. `p`, `decision` and `why` weigh the edge from a premise's parent: under an `and` parent its importance, under an `or` parent its probability. A decision's `depends_on` names what it rests on: when one of those is invalidated, so is the decision. Every write takes `author`, who writes it, as a claim names it.

A premise takes `kind` (`goal`, `condition`, `fact` or `test`; a fact is stated by an authority, with their words in `said`), `needs` (`{and: [...]}`, `{or: [...]}`, or the same as text, `'"a" & ("b" | "c")'`), a test's `reads`, `context` (what it was written from: `{id}` for a log item, `{type: 'note', text}` for free text) and `note` (free text, kept in its context as a note); an edit takes `complete` and a new `key`. `await` is `authority`, `environment`, a test's key or `none`. The older names still work and are sent under the new ones: `as` (author), `role` (kind), `human` (authority), a plain string in `context`; a claim's `agent` is sent as `author`. Its status is `verified`, `refuted` or `open`. A decision written with `gate: true` is the client's own bookkeeping: it stays in the log, and a model that reads the log is never shown it. A key of only dots, or with `[[` or `]]`, is refused before any request.

`choices` and `rank` name the state as each model call's causal state (the premises the call is about and what relates to them, or the `parts` you pass), and the server writes what the face proposed and decided into its log; the loop writes the candidates and each candidate's `p`, by `author`. `choices` is a cheap, fast brainstorm of competing approaches; `rank` asks which candidate, if it works, settles the premise on its own and is most likely to work. A proposal whose key is already a premise elsewhere in the state, or that a decision finds is the same condition as one, is not written (a premise has one parent); that yes or no check is asked with the text a model reads for its keys (`states.input`) and written with `gate: true`.

Refining a goal is yours: write its sub-goals (`and`) or candidates (`or`) with `states.items.add`, check the split with a decide question from a face (`maestro.decide`), and mark the goal `complete` when you judge its children are enough. The skill says how.

A write answers `{object: "state.reply", text, ...}`, where `text` is the result and the trees' last lines. A premise write answers `reading` (the premise as it reads now: `key`, `value`, `kind`, `status`, `needs`, `reads`, `complete`, `was`, `reopened`, `context`), and an add of several `readings`; an add also answers `items` (each record written with its id and `author`). Both answer `status_changes` (every status the write moved, each `{type, key | id, from, to, because}`, an invalidation spreading along the edges) and, when there is one, `warnings` (such as an `or` parent's children's `p` not summing to 1; never a refusal). A refusal (a key that exists, a branch another agent holds, a batch with one bad item) is thrown as an `HwAPIError` whose `body` is the server's reply.

Pass `agent` to the client to name the agent writing: it goes on every request as `X-Headwaters-Agent`, the author of what a call writes to a state (a model call that names a causal state included), a claim records it, and `hw.states.releaseAll(id)` releases every claim it holds.

## Maestro

```ts
hw.maestro.model({owner: 'seed', face: 'editor', decoder: 'jev-latest'})  // '@seed~editor:maestro-1/jev-latest'
hw.maestro.composite(['@username~alice', '@username~bob'])                                        // '(@username~alice | @username~bob)'

await hw.maestro.choices({face: '@username~alice', state: 'A colleague asks you to sign a grant you have not read.'})
await hw.maestro.decide({
  face: '@username~alice',
  input: 'A colleague asks you to sign a grant you have not read, due in an hour.',
  questions: [{type: 'predicate', name: 'signs', instructions: 'Does the speaker sign?'}],
})
```

`face` is a face (`@alice`, `@owner~alice`), a composite, or a full model string. `decide` runs on `jev-latest` unless you name another `decoder`.

With `causalState`, the face reads the parts of a state you name beside its own input: any mix of `graph`, `log`, `query`, `keys` and `synopsis`. An id with no part is refused before any request. The server writes what the call produced into the state's log: `choices` gives the choices item's id (`choices_item`) and an `id` on each option, `decide` the id of each decision written (`decision_items`, in question order, each resting on `dependsOn`), and both report what was read on `causal_state`. `stateId` with `premise` is short for `causalState: {id, keys: [premise]}`. `decide` with `stateId` and `rank: key` ranks an OR premise's candidates and writes each one's `p`. `systemone` takes the questions keyed by id.

```ts
const opts = await hw.maestro.choices({face: '@seed~product-manager', causalState: {id: s.id, keys: ['the menu']}, question: 'What to check first?'})
await hw.maestro.decide({face: '@seed~senior-software-engineer', causalState: {id: s.id, keys: ['the menu'], log: true},
  options: opts.choices ?? [], dependsOn: [opts.choices_item!]})
await hw.maestro.decide({face: '@seed~editor', stateId: s.id, rank: 'the menu'})
await hw.maestro.systemone({face: '@seed~editor', causalState: {id: s.id, synopsis: true}, questions: {go: {type: 'noul', instructions: 'Ready to cook?'}}})
```

## Chat

The chat endpoints take and return the formats you already use, and every field of the body is sent as it is, the Headwaters-only ones included (`profile_placement`, `register`, ...).

`model` is the face over the chat model that writes the answer: `@owner~face:maestro-1/<chat model>`, with the chat model from `hw.models.list({kind: 'chat'})`.

`causal_state: {id, ...parts}` has the face read those parts of a state, and the answer is written into its log, so send only the new messages. What was read is on the answer's `causal_state`, and on a stream's `causalState`. A stream stopped part way writes nothing.

```ts
const model = hw.maestro.model({owner: 'seed', face: 'editor', decoder: chatModel})
const reply = await hw.chat.completions.create({
  model,
  messages: [{role: 'user', content: 'What would you cook for six on a budget?'}],
})

const stream = await hw.chat.completions.create({model, messages, stream: true})
for await (const chunk of stream) process.stdout.write(chunk.choices[0]?.delta.content ?? '')

await hw.responses.create({model, input: 'Hello'})                                // the Responses format
await hw.messages.create({model, max_tokens: 200, messages: [{role: 'user', content: 'Hello'}]})  // the Messages format
```

A refusal that arrives after the stream has started is thrown from the loop as an `HwAPIError`.

To stop a stream, `break` out of the loop, call `stream.abort()`, or abort the `signal` you passed with the request: each closes the connection. After `abort()` the loop ends quietly; after the signal it throws the signal's reason. While a stream is read, `timeout` is the longest it may stay silent between two chunks (the server's keep-alives count).

## Faces and compiling

```ts
for await (const face of hw.faces.list({for: 'pricing a SaaS plan', sort: 'fit'})) console.log(face.alias)
const page = await hw.faces.list({limit: 20})       // one page: {data, has_more, next_cursor}

await hw.faces.get('editor', {owner: 'seed'})
await hw.faces.create({name: 'Ada', alias: 'ada'})
await hw.faces.edit('ada', {description: 'A careful reviewer'})
await hw.faces.neighbors('ada', {k: 5})
await hw.faces.stats()
await hw.faces.diff(['ada', 'bob'])
await hw.faces.upload('ada', file, {type: 'document'})
await hw.faces.lock('ada')

const doc = await hw.compile.documents.create({alias: 'ada', label: 'essay', content: text})
await hw.compile.documents.make(doc.document_id)                // {rush: true} starts it now, at the rush rate
await hw.compile.documents.waitUntilDone(doc.document_id, {onProgress: (p) => console.log(p.status, p.progress)})
await hw.compile.documents.status(doc.document_id)
await hw.compile.documents.pause(doc.document_id)
await hw.compile.documents.reset(doc.document_id)
// hw.compile.threads has the same methods, plus message() and setMessages()
```

`waitUntilDone` reads the status with a growing wait. It throws `CompileStopped` when a compile fails with no retries left or is paused, and `CompileWaitTimeout` when the wait runs out; the compile goes on either way.

## Models, account and keys

```ts
await hw.models.list({kind: 'decision'})
await hw.account.me()
await hw.account.state()
await hw.account.balance()
await hw.account.usage({group_by: 'date'})                // or face_id, face, api_key_id, llm_model; filter with {face_id} or {face}

await hw.keys.list()                                   // login token only
await hw.keys.create({name: 'ci', budget_usd: 5})
await hw.keys.edit(id, {name: 'ci-2'})
await hw.keys.revoke(id)
```

`keys.*`, `faces.delete`, `faces.share` and `faces.publish` need a login token, not an API key; their return types are marked `JwtOnly`. Pass the login token as `apiKey` to call them. Billing changes (cards, top-ups, plans) are in the dashboard and the CLI.

## Errors

Every refusal is an `HwAPIError`:

```ts
import {HwAPIError} from '@headwaters-ai/sdk'

try {
  await hw.compile.documents.make(id, {rush: true})
} catch (err) {
  if (err instanceof HwAPIError) {
    err.status      // the HTTP status; 0 when the API could not be reached
    err.code        // the server's error code, when it named one
    err.message     // the server's sentence
    err.hint        // what to do, for refusals that hinge on the account (credit, allowance, rate limit)
    err.retryAfter  // seconds, when the server named a wait
    err.body        // the refusal as the server sent it
  }
}
```

A long model call is held open by the server, which answers 200 at once and writes the result when it is done. If it fails after that, the refusal arrives in the body; it is thrown with its real status, never returned as an answer.

## Options

```ts
new Headwaters({
  apiKey,                 // default: HEADWATERS_API_KEY
  baseURL,                // default: HEADWATERS_BASE_URL, or https://api.headwaters.ai/v1
  timeout: 600_000,       // ms; a held model call can take up to five minutes
  maxRetries: 2,          // network errors and 5xx
  fetch,                  // your own fetch
  defaultHeaders: {},     // sent with every request
  agent,                  // the agent writing to states
})
```

Every method also takes `{signal, timeout, maxRetries, headers}` as its last argument.

`timeout` is one deadline for the whole request: every attempt, every wait between them and the reading of the answer. A wait the server asks for that would pass it is not sat out; the request is given up on at once. `Infinity` is no limit.

Retries:

- A GET, PUT or DELETE is retried on a network error or a 5xx, up to `maxRetries`, with a growing wait.
- A POST or PATCH is retried only when the server says it is safe: a 503 that names a wait in `Retry-After`, sent before any work.
- A 429 from the per-minute rate limit is waited out once, for the server's `Retry-After` up to 60 seconds, then asked again. A 429 for a used allowance is not waited: it lasts until the allowance resets.

The API key is kept out of sight: it is not in `JSON.stringify(hw)`, in `console.log(hw)`, or in any error.

## Types

Request and response types come from the API's published schema (`src/generated/openapi.ts`, made by `npm run gen`), and CI fails when the two disagree. Where the schema leaves a body open (states, choices, chat), the types are written by hand from what the routes take. The generated `paths`, `components` and `operations` are exported too.

## Development

The TypeScript SDK lives in `typescript/` of [Headwaters-AI/sdk](https://github.com/Headwaters-AI/sdk). From there:

```bash
cd typescript
npm ci
npm run check        # tsc --strict, unit tests, build
npm run test:pack    # npm pack, then import from scratch ESM and CommonJS projects
npm run gen          # regenerate the types from the live schema
npm run gen:check    # fail if they differ
HEADWATERS_API_KEY=... HEADWATERS_LIVE=1 npm run test:live   # the live smoke test; saves each exchange under typescript/out/live/
```

Releases come from `publish.yml`, run by a GitHub release tagged `ts-vX.Y.Z`; nobody publishes by hand.

## Licence

MIT
