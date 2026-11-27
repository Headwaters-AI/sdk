# Headwaters SDKs

Call Headwaters from your app or agent with typed methods: states, Maestro, chat, faces, compiling, models, your account and API keys.

| Language | Folder | Package |
|---|---|---|
| TypeScript | [`typescript/`](typescript/) | `@headwaters-ai/sdk` on npm |

Each SDK is built from the API's published schema, `https://api.headwaters.ai/openapi.json`, and CI fails when an SDK's generated types and the schema disagree. One schema change updates every SDK in one pull request.

Each SDK releases on its own, from a GitHub release; nobody publishes by hand.

## Licence

MIT
