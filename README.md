# Headwaters SDKs

Call Headwaters from your app or agent with typed methods: states, Maestro, chat, faces, compiling, models, your account and API keys.

| Language | Folder | Package |
|---|---|---|
| TypeScript | [`typescript/`](typescript/) | `@headwaters-ai/sdk` on npm |
| Python | [`python/`](python/) | `headwaters-ai` on PyPI (`import headwaters_ai`) |

Each SDK is built from the API's published schema, `https://api.headwaters.ai/openapi.json`, and CI fails when an SDK's generated types and the schema disagree. The two read alike: the same resources and methods, in each language's own style. One schema change updates every SDK in one pull request.

Each SDK releases on its own, from a GitHub release: a `ts-vX.Y.Z` tag publishes the TypeScript SDK to npm, and a `py-vX.Y.Z` tag publishes the Python SDK to PyPI. Nobody publishes by hand.

Both read the key from `HEADWATERS_API_KEY` and the base URL from `HEADWATERS_BASE_URL` when none is passed.

## State

A **state** is the text content you ask a virtual model to consider. It can be the same context you give a typical chat or decision model: messages, tool calls, structured prompts, retrieved document chunks, and so on.

It goes in `state` on choices and System One, and in `input` on decisions (OpenAI's field name, the only exception). A virtual model never reads a causal state itself: send its text (`states.items.context`, which is `GET /v1/states/{id}/items?format=context`) as the state.

## Licence

MIT
