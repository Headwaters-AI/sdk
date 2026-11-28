// Types from the live schema: https://api.headwaters.ai/openapi.json (or OPENAPI_URL).
//
// One fix is made before generating: the schema gives PUT and POST on
// /v1/faces/{face_id}/avatar/upload the same operationId, which generates two
// members with one name, and that does not compile. The POST's is renamed with a
// _post suffix. Filed as Headwaters-AI/faces-backend-shared#2100; drop
// this once the schema is fixed.
import openapiTS, {astToString} from 'openapi-typescript'

export const SCHEMA_URL = process.env.OPENAPI_URL || 'https://api.headwaters.ai/openapi.json'

export async function generate() {
  const resp = await fetch(SCHEMA_URL)
  if (!resp.ok) throw new Error(`${SCHEMA_URL} answered ${resp.status}`)
  const schema = await resp.json()
  const seen = new Set()
  for (const item of Object.values(schema.paths ?? {})) {
    for (const [method, op] of Object.entries(item)) {
      if (!op || typeof op !== 'object' || !op.operationId) continue
      if (seen.has(op.operationId)) op.operationId = `${op.operationId}_${method}`
      seen.add(op.operationId)
    }
  }
  const ast = await openapiTS(schema, {defaultNonNullable: false})
  return '/**\n * Generated from ' + SCHEMA_URL + ' by openapi-typescript (npm run gen).\n * Do not edit by hand: CI fails when this file and the schema disagree.\n */\n\n' + astToString(ast)
}
