// dist/cjs holds CommonJS files inside a package whose type is module: this marks them as such.
import fs from 'node:fs'
fs.writeFileSync(new URL('../dist/cjs/package.json', import.meta.url), JSON.stringify({type: 'commonjs'}) + '\n')
