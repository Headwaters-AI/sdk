// Packs the package, installs the tarball into a scratch ESM project and a scratch
// CommonJS project, and in each one imports it, sends one request through a mock
// fetch, and type-checks a TypeScript caller under that project's module rules.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.resolve(new URL('..', import.meta.url).pathname)
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'hw-sdk-pack-'))
const run = (cmd, args, cwd) => execFileSync(cmd, args, {cwd, stdio: ['ignore', 'pipe', 'inherit']}).toString()

const out = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', work], root))
const tgz = path.join(work, out[0].filename)
const files = out[0].files.map((f) => f.path).sort()
console.log(`packed ${out[0].filename}: ${files.length} files, ${out[0].size} bytes`)
for (const bad of files.filter((f) => /^(src|test|scripts|out)\//.test(f) || f.endsWith('.tgz'))) {
  throw new Error(`the tarball carries ${bad}`)
}

const tsc = path.join(root, 'node_modules', '.bin', 'tsc')
const typesNode = path.join(root, 'node_modules', '@types', 'node')

const mockCall = `
  let sent
  const hw = new Headwaters({apiKey: 'hw_pack_test', fetch: async (url, init) => {
    sent = {url, method: init.method, body: init.body}
    return new Response(JSON.stringify({id: 'fs_1'}), {headers: {'content-type': 'application/json'}})
  }})
  const s = await hw.states.create()
  if (s.id !== 'fs_1' || sent.url !== 'https://api.headwaters.ai/v1/states' || sent.method !== 'POST') throw new Error('wrong request: ' + JSON.stringify(sent))
  if (!(new HwAPIError(400, 'x') instanceof Error)) throw new Error('HwAPIError is not an Error')
  if (JSON.stringify(hw).includes('hw_pack_test')) throw new Error('the key is in JSON')
`

const projects = {
  esm: {
    pkg: {name: 'esm-consumer', private: true, type: 'module'},
    files: {
      'index.js': `import {Headwaters, HwAPIError, VERSION} from '@headwaters-ai/sdk'\nimport def from '@headwaters-ai/sdk'\nif (def !== Headwaters) throw new Error('default export')\n${mockCall}\nconsole.log('esm ok', VERSION, process.version)\n`,
      'caller.ts': `import {Headwaters, type StateReply} from '@headwaters-ai/sdk'\nconst hw = new Headwaters({apiKey: 'x'})\nexport async function f(): Promise<StateReply> {\n  const s = await hw.states.create({goal: 'g'})\n  return hw.states.items.add(s.id, {key: 'k', value: 'v', or: 'goal'})\n}\n`,
      'tsconfig.json': JSON.stringify({compilerOptions: {strict: true, module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2022', noEmit: true, types: ['node'], typeRoots: [path.dirname(typesNode)]}, include: ['caller.ts']}),
    },
  },
  cjs: {
    pkg: {name: 'cjs-consumer', private: true, type: 'commonjs'},
    files: {
      'index.js': `const {Headwaters, HwAPIError, VERSION} = require('@headwaters-ai/sdk')\n;(async () => {\n${mockCall}\nconsole.log('cjs ok', VERSION, process.version)\n})().catch((e) => { console.error(e); process.exit(1) })\n`,
      'caller.ts': `import {Headwaters, StateReply} from '@headwaters-ai/sdk'\nconst hw = new Headwaters({apiKey: 'x'})\nexport async function f(): Promise<StateReply> {\n  const s = await hw.states.create({goal: 'g'})\n  return hw.states.items.add(s.id, {key: 'k', value: 'v', or: 'goal'})\n}\n`,
      'tsconfig.json': JSON.stringify({compilerOptions: {strict: true, module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2022', noEmit: true, types: ['node'], typeRoots: [path.dirname(typesNode)]}, include: ['caller.ts']}),
    },
  },
}

for (const [name, p] of Object.entries(projects)) {
  const dir = path.join(work, name)
  fs.mkdirSync(dir)
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(p.pkg))
  for (const [f, text] of Object.entries(p.files)) fs.writeFileSync(path.join(dir, f), text)
  run('npm', ['install', '--no-audit', '--no-fund', '--silent', tgz], dir)
  process.stdout.write(run('node', ['index.js'], dir))
  run(tsc, ['-p', 'tsconfig.json'], dir)
  console.log(`${name}: types check under NodeNext`)
}
console.log(`pack test passed (${work})`)
