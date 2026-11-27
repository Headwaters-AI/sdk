// Writes src/version.ts from package.json, so the version in the code is the one released.
import fs from 'node:fs'
const {version} = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const file = new URL('../src/version.ts', import.meta.url)
const text = `/** This package's version. Written by scripts/version.mjs at build time. */\nexport const VERSION = '${version}'\n`
if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text)
