# Changelog

## 0.7.2

A premise can now say how long a check of it holds.

- **Types:** `ttl_seconds` (seconds, or null to clear it) on a premise to add and on an edit. A premise as reads show it, and a write's `reading`, carry `ttl_seconds`, `verified_at` and `verified_until`. A reading's status can be `expired`: the verification's TTL has passed, and the premise counts as not verified until it is verified again. The existing methods send the field as given.
- **Schema:** the generated schema types are regenerated from the live API, which adds the routes and fields that went live since 0.7.1.

## 0.7.1

A face can now have a state of its own.

- **Types:** `Face.state` is the face's state as `{id, name}`, or null, and `FaceEditParams.state` sets it (a state's id) or clears it (null). `faces.edit(face, {state: "fs_..."})` works with the existing method.
- **Name a state by its face:** every state method that takes a state id also takes a face written in full, `@owner~alias`, for the state that face points to.

## 0.7.0

A branch of a state is now given out as a task, and a task can say what its agent was asked to do.

- **Renamed: `states.claim` is now `states.task`.** The server no longer has a claim route, so `states.claim` in 0.6.0 and older gets a 404. Call `states.task(id, key=..., author=..., ttl_seconds=...)` in Python, or `states.task(id, {key, author, ttl_seconds})` in TypeScript. `release` and `release_all` (`releaseAll`) are unchanged.
- **New on a task:** `prompt` (what the agent was asked to do), `models` (the virtual models it may call, whole or any part of one), `cookbooks` (what it reads) and `rules` (how to use them). Reads echo them back.
- **Types:** a reply's `claim` is now `task`, and in state reads `claimed_by` is now `tasked_to` and `claims` is now `tasks`.

## 0.6.0

### 0.6.0

Refining a goal is now your own job, guided by the skill.

- **Removed: `states.refine`.** Write sub-goals with `states.items` (AND when all are needed, OR when one is enough). To find what a split may leave out, ask a face in chat to name any condition still needed, and treat the reply as candidates: add one only when the goal's own wording requires it. Only tests with evidence verify a premise.
- **`states.choices` and `states.rank` are unchanged,** except that `rank` now asks which candidate settles the goal on its own and is most likely to work.
- **Types:** `RefineOptions` is removed. `RefineResult` and `RefineSpent` are now `LoopResult` and `LoopSpent`; the old names still work. They no longer carry `tree`. `refined_by` accepts only `"choices"`.
- **Older SDKs:** calling `refine` now gets a 410, "refine was removed: add sub-goals yourself; choices proposes options, decide ranks them (see the skill)", and nothing is charged.

## 0.5.1

### 0.5.1

Premises use one set of names everywhere.

- **Names:** `kind` (goal, condition, fact or test) replaces `role`; writes and claims are signed with `author`; `origin` and `await` take `authority`; a test lists what it `reads`.
- **Context:** `context` is a list of typed references and `note` is its own field.
- **Replies:** each premise comes back as its `reading`; `status_changes` use `type`.
- **Refine:** sends the same requests as the CLI.

## 0.5.0

### 0.5.0

Virtual models can now read a causal state directly, and the SDK keeps every paid answer.

- **Causal state on model calls:** chat, responses, messages, choices, decisions and systemone take `causal_state` with an id and at least one part (`graph`, `log`, `query`, `keys`, `synopsis`). Naming no part is refused before any request. The counts the server reports are returned.
- **Reading a state:** `states.get` takes the same parts plus `at`; `states.input` returns the exact text a model would receive.
- **Premises:** writes take `kind`, `needs`, `reads`, `context` and `gate`, and return what the premise was and which premises it reopened. Keys made only of dots, or containing `[[` or `]]`, are refused before any request.
- **No lost answers:** when recording a paid answer into a state fails, the answer is still returned.
- **Retries:** a POST or PATCH is resent only when the server marks the refusal as safe to retry.
- **Agents:** the `agent` you set is sent on every request.
- **Types:** regenerated from the live API.

## 0.4.0

**TypeScript (`@headwaters-ai/sdk`)**

A state now has one resource, `items`, and no model reads a state: the SDK sends the state's text instead.

Breaking:
- `states.premises` is gone. Use `states.items`: `add` (one item, or up to 20 in one write, all or none), `edit(id, key, ...)`, `delete(id, key)`, and `get` to read.
- `states.proof` is gone: `states.items.get(id)` reads the trees as text, context, json, problog or dot, one branch with `key`, or a search with `query`. `states.items.text(id)` returns the outline a person reads, and `states.items.context(id)` the state as a model reads it, to send as the situation.
- `states.items(id)`, the list of every write, is now `states.history(id)`.
- `states.create` takes `name`, `description` and `goal` only.
- A note is a message item: `items.add(id, {type: 'message', role: 'assistant', content, about: key})`.
- `maestro.decide`: `weigh` is now `rank: key`. `maestro.choices` no longer takes `dependsOn`.

New:
- Item types: premises, messages, decisions and choices records. A decision you write back gets a `dec_...` id that a premise or a later decision can rest on.
- `states.fork(id, {at, name, description})`.
- `maestro.choices` and `maestro.decide` with `stateId` send the state as a model reads it and write the result back: the options as a choices item (`choices_item`), each decision as a decision item (`decision_items`).
- `refine`, `choices` and `rank` write each decision they make back to the state, with what it depends on.

Changed:
- `refine`, `choices` and `rank` no longer link a proposal to a premise elsewhere in the state, since a premise has one parent: such a proposal is skipped and reported in the steps.

**Python (`headwaters-ai`)**

A state now has one resource, `items`, and no model reads a state: the SDK sends the state's text instead. Both the sync and async clients change.

Breaking:
- `states.premises` is gone. Use `states.items`: `add` (one item, or a list of up to 20 in one write, all or none), `edit(id, key, {...})`, `delete(id, key)`, and `get` to read.
- `states.proof` is gone: `states.items.get(id)` reads the trees as text, context, json, problog or dot, one branch with `key=`, or a search with `query=`. `states.items.text(id)` returns the outline a person reads, and `states.items.context(id)` the state as a model reads it, to send as the situation.
- `states.items(id)`, the list of every write, is now `states.history(id)`.
- `states.create` takes `name=`, `description=` and `goal=` only.
- A note is a message item: `items.add(id, {"type": "message", "role": "assistant", "content": ..., "about": key})`.
- `maestro.decide`: `weigh=` is now `rank=key`. `maestro.choices` no longer takes `depends_on=`.

New:
- Item types: premises, messages, decisions and choices records. A decision you write back gets a `dec_...` id that a premise or a later decision can rest on.
- `states.fork(id, at=..., name=..., description=...)`.
- `maestro.choices` and `maestro.decide` with `state_id=` send the state as a model reads it and write the result back: the options as a choices item (`choices_item`), each decision as a decision item (`decision_items`).
- `refine`, `choices` and `rank` write each decision they make back to the state, with what it depends on.

Changed:
- `refine`, `choices` and `rank` no longer link a proposal to a premise elsewhere in the state, since a premise has one parent: such a proposal is skipped and reported in the steps.

## 0.3.0

**TypeScript (`@headwaters-ai/sdk`)**

Faces take text only, and the account and face fields use face names throughout.

Breaking:
- Removed `faces.import`. A face's sources are text: upload a transcript or a document with `faces.upload`. Audio and video uploads are refused.
- `faces.neighbors` no longer takes `component`.
- `account.usage` filters with `face_id` and `face`, and groups by `face_id` (the default) or `face`. `model_iam_id` and `model_username` are gone from its parameters.
- Faces and account preferences no longer have `default_model`: name the model in each request. API keys no longer take `scopes`.
- Usage, models and rates show only what you are charged: `provider_cost_usd`, `markup_usd`, `markup_rate`, `prices_include_markup`, `markup_applies` and the markup fields on rates are gone.
- Decision responses no longer list `cause` or `causes`.

New and renamed in the types:
- The balance has `account_id`. Closing an account reports `states_deleted`. Group members carry `face_id` and `face_ids`. Face tags live at `/v1/faces/{face_id}/tags`.

**Python (`headwaters-ai`)**

Faces take text only, and the account and face fields use face names throughout. Both the sync and async clients change.

Breaking:
- Removed `faces.import_`. A face's sources are text: upload a transcript or a document with `faces.upload`. Audio and video uploads are refused.
- `faces.neighbors` no longer takes `component`, and `faces.upload` no longer takes `emails_per_thread` (use `per_thread`).
- `account.usage` takes `face_id=` and `face=`, and groups by `face_id` (the default) or `face`. `model_iam_id=` and `model_username=` are gone.
- Faces and account preferences no longer have `default_model`: name the model in each request. API keys no longer take `scopes`.
- Usage, models and rates show only what you are charged: `provider_cost_usd`, `markup_usd`, `markup_rate`, `prices_include_markup`, `markup_applies` and the markup fields on rates are gone.
- Decision responses no longer list `cause` or `causes`.

New and renamed in the models:
- The balance has `account_id`. Closing an account reports `states_deleted`. Group members carry `face_id` and `face_ids`. Face tags live at `/v1/faces/{face_id}/tags`.

## 0.2.0

**TypeScript (`@headwaters-ai/sdk`)**

States are now written only through their premises, and a few names changed to match the API.

Breaking:
- Removed `states.compact`, `states.note` and `states.import`. To add a note, call `states.premises.edit(id, {key, note})`.
- The client option `session` is now `agent`, sent as the `X-Headwaters-Agent` header. `states.releaseSession` is now `states.releaseAll(id, {agent})`, which releases every claim that agent holds (by default the client's `agent`).
- `states.create` takes `name`, `description`, `model`, `causes_visible` and `goal`. It no longer takes `items`, `premises` or `version`.
- `states.items` takes `order`, `limit` and `after` only. It is the state's history and is read only.
- Faces no longer take or return `default_tools`.

New:
- Premises take weights: `p`, `decision` and `why` on the edge from the parent, and inputs in `on` can be weighted (`{key, p, decision, why}`). Premises also take `touches`. An edit can also set `op`, `and`, `or`, `role`, `origin` and `refined_by`.
- A premise add or edit returns `status_changes`, `warnings` and `decisions_made_under_old_values`.

Under the hood, `maestro.decide` and the refine, choices and rank helpers now send `state_id` instead of `conversation`.

**Python (`headwaters-ai`)**

States are now written only through their premises, and a few names changed to match the API. Both the sync and async clients change.

Breaking:
- Removed `states.compact`, `states.note` and `states.import_`. To add a note, call `states.premises.edit(id, {"key": ..., "note": ...})`.
- The client argument `session=` is now `agent=`, sent as the `X-Headwaters-Agent` header. `states.release_session` is now `states.release_all(id, agent=...)`, which releases every claim that agent holds (by default the client's `agent`).
- `states.create` takes `name`, `description`, `model`, `causes_visible` and `goal`. It no longer takes `items`, `premises` or `version`.
- `states.items` takes `order`, `limit` and `after` only. It is the state's history and is read only.
- Faces no longer take or return `default_tools`.

New:
- Premises take weights: `p`, `decision` and `why` on the edge from the parent, and inputs in `on` can be weighted (`{"key", "p", "decision", "why"}`). Premises also take `touches`. An edit can also set `op`, `and`, `or`, `role`, `origin` and `refined_by`.
- `premises.edit` now sends a field set to `None` as null, so you can clear `role`, `origin` or `touches`.
- A premise add or edit returns `status_changes`, `warnings` and `decisions_made_under_old_values`.

Under the hood, `maestro.decide` and the refine, choices and rank helpers now send `state_id` instead of `conversation`.
