/**
 * The live smoke test, against https://api.headwaters.ai (or HEADWATERS_BASE_URL). Runs only
 * with HEADWATERS_API_KEY set and HEADWATERS_LIVE=1. It makes one state and deletes it, reads
 * faces and models, and makes three small billed calls (choices, a decision and
 * one streamed chat). It creates, compiles, publishes and shares no face.
 *
 * Every request and response is saved under out/live/ (gitignored), with the
 * Authorization header replaced, so they can be read before a pass is trusted.
 */
import fs from 'node:fs'
import path from 'node:path'
import {afterAll, describe, expect, it, vi} from 'vitest'
import {Headwaters, HwAPIError} from '../../src/index.js'

vi.setConfig({testTimeout: 300_000, hookTimeout: 60_000})
const LIVE = process.env.HEADWATERS_LIVE === '1' && !!process.env.HEADWATERS_API_KEY
const OUT = new URL('../../out/live', import.meta.url).pathname
const FACE_A = process.env.HEADWATERS_LIVE_FACE_A ?? '@seed~product-manager'
const FACE_B = process.env.HEADWATERS_LIVE_FACE_B ?? '@seed~senior-software-engineer'
const OWN_FACE = (process.env.HEADWATERS_LIVE_OWN_FACE ?? '').trim()
const CHAT_MODEL = process.env.HEADWATERS_LIVE_CHAT_MODEL ?? '@seed~editor:maestro-1/gpt-4o-mini'

let n = 0
const saved: string[] = []

/** A fetch that saves each exchange. The key never reaches the file. */
const recording = async (input: string, init: RequestInit = {}): Promise<Response> => {
  const headers = {...(init.headers as Record<string, string>)}
  if (headers.Authorization) headers.Authorization = 'Bearer [redacted]'
  let reqBody: unknown = init.body
  if (typeof reqBody === 'string') {
    try {
      reqBody = JSON.parse(reqBody)
    } catch {
      // kept as text
    }
  }
  const started = Date.now()
  const resp = await fetch(input, init)
  const id = String(++n).padStart(2, '0')
  const u = new URL(input)
  const file = path.join(OUT, `${id}-${init.method ?? 'GET'}-${u.pathname.replace(/^\//, '').replace(/[^\w.-]+/g, '_')}.json`)
  const copy = resp.clone()
  const write = async () => {
    const text = await copy.text()
    let body: unknown = text
    try {
      body = JSON.parse(text)
    } catch {
      // SSE or text: kept as it came
    }
    fs.writeFileSync(file, JSON.stringify({
      request: {method: init.method ?? 'GET', url: input, headers, body: reqBody},
      response: {status: resp.status, ms: Date.now() - started, headers: Object.fromEntries(resp.headers.entries()), body},
    }, null, 2))
    saved.push(file)
  }
  pending.push(write())
  return resp
}
const pending: Array<Promise<void>> = []

describe.skipIf(!LIVE)('live: api.headwaters.ai', () => {
  const hw = new Headwaters({
    apiKey: process.env.HEADWATERS_API_KEY,
    baseURL: process.env.HEADWATERS_BASE_URL,
    fetch: recording,
    agent: `sdk-smoke-${Date.now()}`,
  })
  let stateId: string | undefined
  let balanceBefore: number | undefined
  const log: Record<string, unknown> = {}

  afterAll(async () => {
    if (stateId) await hw.states.delete(stateId).catch(() => undefined)
    await Promise.all(pending)
    const after = (await hw.account.balance().catch(() => undefined))?.balance_usd
    await Promise.all(pending)
    log.spent_usd = balanceBefore !== undefined && typeof after === 'number' ? Number((balanceBefore - after).toFixed(6)) : null
    log.files = saved.map((f) => path.basename(f)).sort()
    fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(log, null, 2))
  })

  it('prepares out/live', () => {
    fs.rmSync(OUT, {recursive: true, force: true})
    fs.mkdirSync(OUT, {recursive: true})
  })

  it('reads the account and the models', async () => {
    const bal = await hw.account.balance()
    balanceBefore = bal.balance_usd
    expect(typeof bal.balance_usd).toBe('number')
    expect(typeof bal.account_id).toBe('string')
    const usage = await hw.account.usage({group_by: 'face'})
    log.usage_rows = usage.rows.length
    for (const row of [...usage.rows, usage.totals]) expect(row).not.toHaveProperty('provider_cost_usd')
    const models = await hw.models.list({kind: 'decision'})
    expect(models.data.map((m) => m.id)).toContain('jev-latest')
    const me = await hw.account.me()
    expect(me.success).toBe(true)
  })

  it('reads faces: a page, and one face', async () => {
    const page = await hw.faces.list({limit: 2})
    expect(Array.isArray(page.data)).toBe(true)
    const f = await hw.faces.get(FACE_A.replace(/^@seed~/, ''))
    expect(f.alias).toBe(FACE_A.replace(/^@seed~/, ''))
  })

  // compile status is readable only for a face the key's account owns: name one with a compiled
  // document, or the test is skipped (a seed face belongs to the seed account, so it answers 404)
  it.skipIf(!OWN_FACE)('reads one compile status', async () => {
    const st = await hw.compile.documents.statuses({alias: OWN_FACE.split('~').pop()!.replace(/^@/, '')})
    expect(Array.isArray(st)).toBe(true)
    log.compile_statuses = st.length
    if (st[0]) {
      const one = await hw.compile.documents.status(st[0].id)
      expect(one.id).toBe(st[0].id)
      expect(typeof one.status).toBe('string')
    }
  })

  it('runs the state loop from the example', async () => {
    const s = await hw.states.create({goal: 'Find why churn jumped in October'})
    stateId = s.id
    expect(s.id).toMatch(/^fs_/)
    expect(s.goal?.object).toBe('state.reply')

    const added = await hw.states.items.add(s.id, [
      {key: 'processor move broke renewals', value: 'Renewals failed after the card processor changed', or: 'goal'},
      {key: 'pricing change scared renewals', value: 'The October price rise put people off renewing', or: 'goal'},
    ])
    expect(added.items?.map((i) => (i as {key?: string}).key)).toEqual(['processor move broke renewals', 'pricing change scared renewals'])

    const dup = await hw.states.items.add(s.id, {key: 'goal', value: 'again'}).catch((e) => e)
    expect(dup).toBeInstanceOf(HwAPIError)
    expect(dup.status).toBe(409)
    log.duplicate_refusal = {status: dup.status, message: dup.message}

    // all or none: the second item's parent does not exist, so the first is not written either
    const half = await hw.states.items.add(s.id, [{key: 'never written', value: 1, or: 'goal'}, {key: 'orphan', value: 1, and: 'no such premise'}]).catch((e) => e)
    expect(half).toBeInstanceOf(HwAPIError)
    log.batch_refusal = {status: half.status, message: half.message}

    const text = await hw.states.items.get(s.id)
    expect(text.object).toBe('state.items')
    expect(text.text).toContain('processor move broke renewals')
    expect(text.text).not.toContain('never written')
    const json = await hw.states.items.get(s.id, {format: 'json'})
    expect(json.object).toBe('list')
    expect(json.data?.some((i) => i.type === 'premise' && i.key === 'processor move broke renewals')).toBe(true)

    await hw.states.items.edit(s.id, 'processor move broke renewals', {description: 'the card processor changed on Oct 1'})
    const noted = await hw.states.items.add(s.id, {type: 'message', role: 'assistant', content: 'started from the SDK smoke test', about: 'goal'})
    expect(Array.isArray(noted.status_changes)).toBe(true)

    // a key with a slash goes in the path, encoded
    await hw.states.items.add(s.id, {key: 'renewals/annual', value: 'annual plans only', and: 'processor move broke renewals'})
    const slashed = await hw.states.items.edit(s.id, 'renewals/annual', {status: 'verified', evidence: 'logs'})
    expect(slashed.reading?.key).toBe('renewals/annual')

    // weighted edges: an or parent whose children's p do not sum to 1 is a warning, never a refusal
    const weighted = await hw.states.items.edit(s.id, 'processor move broke renewals', {p: 0.7, why: 'the dates line up'})
    log.weighted_warnings = weighted.warnings
    expect(weighted.warnings?.length ?? 0).toBeGreaterThan(0)
    await hw.states.items.edit(s.id, 'pricing change scared renewals', {p: 0.3, on: [{key: 'processor move broke renewals', p: 0.5}], touches: ['billing']})
    const branch = await hw.states.items.text(s.id, {key: 'goal', up: true})
    expect(branch).toContain('started from the SDK smoke test')

    const claim = await hw.states.claim(s.id, {key: 'processor move broke renewals', author: 'sdk-smoke', ttl_seconds: 60})
    expect(claim.object).toBe('state.reply')
    await hw.states.release(s.id, {key: 'processor move broke renewals', author: 'sdk-smoke'})
    await hw.states.claim(s.id, {key: 'processor move broke renewals', author: 'sdk-smoke', ttl_seconds: 60})
    const all = await hw.states.releaseAll(s.id, {author: 'sdk-smoke'})
    log.release_all = all.released
    expect(all.object).toBe('state.reply')

    const opts = await hw.maestro.choices({face: FACE_A, stateId: s.id, question: 'What to check first?', maxChoices: 3})
    log.choices = opts.choices
    expect(opts.choices?.length ?? 0).toBeGreaterThan(0)
    expect(opts.choices_item).toMatch(/^cho_/)

    const pick = await hw.maestro.decide({face: FACE_B, stateId: s.id, options: opts.choices ?? [], dependsOn: [opts.choices_item as string]})
    log.decision = pick.answers
    log.decision_items = pick.decision_items
    expect(pick.decision_items?.[0]).toMatch(/^dec_/)

    const written = await hw.states.items.get(s.id, {format: 'json'})
    expect(written.data?.some((i) => i.type === 'decision' && i.id === pick.decision_items?.[0])).toBe(true)
    expect(written.data?.some((i) => i.type === 'choices' && i.id === opts.choices_item)).toBe(true)

    const history: unknown[] = []
    for await (const it of hw.states.history(s.id, {limit: 5})) history.push(it)
    log.history = history.length
    expect(history.length).toBeGreaterThan(0)

    const syn = await hw.states.synopsis(s.id)
    expect(syn).toBeTruthy()

    await hw.states.items.delete(s.id, 'pricing change scared renewals')
    const after = await hw.states.items.text(s.id)
    expect(after).not.toContain('pricing change scared renewals')
  })

  it('streams one chat', async () => {
    const stream = await hw.chat.completions.create({
      model: CHAT_MODEL,
      messages: [{role: 'user', content: 'In one short sentence: what would you cook for six on a budget?'}],
      max_tokens: 80,
      stream: true,
    })
    let text = ''
    let chunks = 0
    for await (const c of stream) {
      chunks++
      text += (c.choices?.[0]?.delta?.content as string | undefined) ?? ''
    }
    log.chat = {chunks, text}
    expect(chunks).toBeGreaterThan(0)
    expect(text.trim().length).toBeGreaterThan(0)
  })

  it('closes the state', async () => {
    expect(stateId).toBeDefined()
    await hw.states.delete(stateId as string)
    const gone = await hw.states.items.add(stateId as string, {key: 'after close', value: 'x'}).catch((e) => e)
    log.after_close = gone instanceof HwAPIError ? {status: gone.status, message: gone.message} : gone
    stateId = undefined
  })
})
