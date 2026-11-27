import fs from 'node:fs'
import {generate} from './openapi.mjs'
fs.writeFileSync(new URL('../src/generated/openapi.ts', import.meta.url), await generate())
console.log('wrote src/generated/openapi.ts')
