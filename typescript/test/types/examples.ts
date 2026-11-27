// The issue's examples, compiled under tsc --strict. Never run: types only.
import {Headwaters, HwAPIError} from '../../src/index.js'
import type {ChatCompletion, ChatCompletionChunk, Face, StateReply, Stream} from '../../src/index.js'

async function example(): Promise<void> {
  const hw = new Headwaters({apiKey: process.env.HEADWATERS_API_KEY}) // baseURL defaults to https://api.headwaters.ai/v1

  const s = await hw.states.create({goal: 'Find why churn jumped in October'})
  await hw.states.premises.add(s.id, [{key: 'processor move broke renewals', or: 'goal'}])
  const proof = await hw.states.proof(s.id)
  const opts = await hw.maestro.choices({face: '@head~growth-winters-f2', stateId: s.id, question: 'What to check first?'})
  const pick = await hw.maestro.decide({face: '@head~skeptical-engineer', stateId: s.id, options: opts.choices ?? []})
  const reply = await hw.chat.completions.create({model: '@head~home-cook:maestro-1/chat', messages: [{role: 'user', content: 'Dinner for six?'}]})

  const text: string | undefined = proof.text
  const answers = pick.answers
  const message: ChatCompletion = reply
  void text, answers, message

  // streaming too
  const stream: Stream<ChatCompletionChunk> = await hw.chat.completions.create({model: '@head~home-cook:maestro-1/chat', messages: [{role: 'user', content: 'hi'}], stream: true})
  for await (const chunk of stream) {
    const piece: string | null | undefined = chunk.choices[0]?.delta.content as string | null | undefined
    void piece
  }

  // single and list forms of premises.add
  const one: StateReply = await hw.states.premises.add(s.id, {key: 'a', and: 'goal'})
  const many: StateReply[] = await hw.states.premises.add(s.id, [{key: 'b'}, {key: 'c'}])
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
  const m: string = hw.maestro.model({owner: 'head', face: 'home-cook', decoder: 'chat'})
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

  // @ts-expect-error: a premise needs a key
  await hw.states.premises.add(s.id, {value: 'x'})
  // @ts-expect-error: a face needs a name and an alias
  await hw.faces.create({alias: 'x'})
  // @ts-expect-error: a chat needs messages
  await hw.chat.completions.create({model: 'm'})
  // @ts-expect-error: role is goal or test
  await hw.states.premises.add(s.id, {key: 'x', role: 'fact'})
}
void example
