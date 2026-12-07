# Changelog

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
