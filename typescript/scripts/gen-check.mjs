// Fails when the checked-in types and the live schema disagree: run `npm run gen` and commit.
import fs from 'node:fs'
import {generate, SCHEMA_URL} from './openapi.mjs'
const want = await generate()
const have = fs.readFileSync(new URL('../src/generated/openapi.ts', import.meta.url), 'utf8')
if (want !== have) {
  console.error(`src/generated/openapi.ts does not match ${SCHEMA_URL}. Run npm run gen and commit the result.`)
  process.exit(1)
}
console.log(`src/generated/openapi.ts matches ${SCHEMA_URL}.`)
