// The issue's examples, compiled under tsc --strict. Never run: types only.
import {Headwaters, HwAPIError} from '../../src/index.js'
import type {ChatCompletion, ChatCompletionChunk, Face, StateItem, StateReply, Stream} from '../../src/index.js'

async function example(): Promise<void> {
  const hw = new Headwaters({apiKey: process.env.HEADWATERS_API_KEY}) // baseURL defaults to https://api.headwaters.ai/v1

  const s = await hw.states.create({goal: 'Find why churn jumped in October'})
  await hw.states.items.add(s.id, [{key: 'processor move broke renewals', value: 'renewals failed', or: 'goal'}])
  const named = await hw.states.update(s.id, {name: 'Churn in October', description: 'Why renewals fell'})
  const found = await hw.states.list({q: 'churn october'})
  const firstName: string | null | undefined = found.data[0]?.name
  for await (const st of hw.states.list()) void st.id
  void named, firstName
  const proof = await hw.states.items.get(s.id)
  const opts = await hw.maestro.choices({face: '@seed~product-manager', causalState: {id: s.id, graph: true}, question: 'What to check first?'})
  const pick = await hw.maestro.decide({face: '@seed~senior-software-engineer', causalState: {id: s.id, graph: true}, options: opts.choices ?? []})
  const reply = await hw.chat.completions.create({model: '@seed~editor:maestro-1/chat', messages: [{role: 'user', content: 'Dinner for six?'}]})

  const text: string | undefined = proof.text
  const answers = pick.answers
  const message: ChatCompletion = reply
  void text, answers, message

  // streaming too
  const stream: Stream<ChatCompletionChunk> = await hw.chat.completions.create({model: '@seed~editor:maestro-1/chat', messages: [{role: 'user', content: 'hi'}], stream: true})
  for await (const chunk of stream) {
    const piece: string | null | undefined = chunk.choices[0]?.delta.content as string | null | undefined
    void piece
  }

  // one item, or a batch, each a premise, message, decision or choices record
  const one: StateReply = await hw.states.items.add(s.id, {key: 'a', value: 'x', and: 'goal'})
  const many: StateReply = await hw.states.items.add(s.id, [{key: 'b', value: 1}, {type: 'message', content: 'a note', about: 'b'},
    {type: 'decision', question: 'q', options: ['x', 'y'], chosen: 'x', p: {x: 0.9, y: 0.1}, depends_on: ['b']},
    {type: 'choices', options: ['x', {name: 'y', description: 'why'}]}])
  const json = await hw.states.items.get(s.id, {format: 'json', key: 'goal', depth: 1})
  for (const it of json.data ?? []) {
    const item: StateItem = it
    if (item.type === 'premise') void item.children
    else if (item.type === 'decision') void item.chosen
  }
  const branch: string = await hw.states.items.text(s.id, {key: 'goal', up: true})
  const situation: string = await hw.states.items.context(s.id, {key: 'goal', depth: 1})
  void situation
  for await (const h of hw.states.history(s.id)) void h.id
  void branch
  void one, many

  // pagination: awaited for a page, iterated for every item
  const page = await hw.faces.list({limit: 10})
  const first: Face | undefined = page.data[0]
  for await (const f of hw.faces.list()) {
    const alias: string = f.alias
    void alias
  }
  void first

  // the model helpers
  const m: string = hw.maestro.model({owner: 'seed', face: 'editor', decoder: 'chat'})
  const c: string = hw.maestro.composite(['@a', '@b'])
  void m, c

  // compile
  const st = await hw.compile.documents.waitUntilDone('doc_1', {onProgress: (p) => void p.progress})
  const status: string = st.status
  await hw.compile.threads.make('th_1', {rush: true})
  void status

  // errors
  try {
    await hw.models.list()
  } catch (e) {
    if (e instanceof HwAPIError) {
      const n: number = e.status
      const code: string | undefined = e.code
      const hint: string | undefined = e.hint
      void n, code, hint
    }
  }

  // a loop's budget and request options, and what a refusal part way says it spent
  const ctl = new AbortController()
  try {
    const r = await hw.states.refine(s.id, 'k', {face: '@cook', recursive: true, depth: Infinity, maxCalls: 50, maxTokens: 100_000}, {signal: ctl.signal})
    const calls: number = r.calls
    void calls
    await hw.states.choices(s.id, 'k', {face: '@cook', maxCalls: 5}, {timeout: 1000})
    await hw.states.rank(s.id, 'k', {face: '@cook'}, {signal: ctl.signal})
  } catch (e) {
    if (e instanceof HwAPIError && e.code === 'budget_exceeded') {
      const spent: number | undefined = e.spent?.calls
      const tokens: number | undefined = e.spent?.usage.input_tokens
      void spent, tokens
    }
  }

  // stopping a stream
  const live = await hw.chat.completions.create({model: 'm', messages: [], stream: true}, {signal: ctl.signal})
  await live.abort()

  // weighted edges, a note, and what a premise write reports
  const w = await hw.states.items.add(s.id, {key: 'd', value: 'v', or: 'goal', p: 0.5, decision: 'dec_1', why: 'w', on: ['a', {key: 'b', p: 0.2}], touches: ['repo'], author: 'ada'})
  const moved: string | undefined = w.status_changes?.[0]?.to
  const what: 'premise' | 'decision' | undefined = w.status_changes?.[0]?.type
  const warned: string[] | undefined = w.warnings
  const now: 'verified' | 'refuted' | 'open' | 'expired' | undefined = w.reading?.status
  const until: string | null | undefined = w.reading?.verified_until
  const was: unknown = w.readings?.[0]?.was
  await hw.states.items.edit(s.id, 'd', {role: null, origin: null, touches: null})
  await hw.states.items.edit(s.id, 'd', {ttl_seconds: 3600})
  await hw.states.items.edit(s.id, 'd', {ttl_seconds: null})
  await hw.states.items.edit(s.id, 'd', {kind: 'fact', said: 'msg_1', note: 'a remark', context: [{id: 'dec_1'}, {type: 'note', text: 't'}], await: 'authority', author: 'ada'})
  await hw.states.releaseAll(s.id, {author: 'ada'})
  await hw.states.task(s.id, {key: 'd', author: 'ada'})
  void moved, what, warned, now, until, was

  // @ts-expect-error: a premise needs a key
  await hw.states.items.add(s.id, {value: 'x'})
  // @ts-expect-error: a face needs a name and an alias
  await hw.faces.create({alias: 'x'})
  // @ts-expect-error: a chat needs messages
  await hw.chat.completions.create({model: 'm'})
  // @ts-expect-error: role is goal or test
  await hw.states.items.add(s.id, {key: 'x', value: 1, role: 'fact'})
  // @ts-expect-error: faces take text only; there is no URL import
  await hw.faces.import('ada', {url: 'https://example.com/a'})
  // @ts-expect-error: a weighted input needs a key
  await hw.states.items.add(s.id, {key: 'x', value: 1, on: [{p: 0.5}]})
  // @ts-expect-error: a decision needs its options
  await hw.states.items.add(s.id, {type: 'decision', question: 'q'})
  // @ts-expect-error: the premises routes are gone: items is the one resource
  await hw.states.premises.add(s.id, {key: 'x', value: 1})
}
void example
