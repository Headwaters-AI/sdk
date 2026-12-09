import {Core, RequestOptions} from '../core.js'
import {HwAPIError} from '../errors.js'
import {CHOICES_DECODER, FaceRef, ModelParts, composite, maestroModel, model} from '../model.js'
import {Loop} from '../refine.js'
import {authorOf} from './states.js'
import {NO_PARTS, checkCausalState, checkKey} from '../causal.js'
import type {CausalState, CausalStateReport} from '../causal.js'
import type {ChoiceOption, ChoicesResponse, DecisionQuestion, DecisionsResponse, JSONObject} from '../types.js'

export interface ChoicesParams {
  /** The face that proposes: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /**
   * A state and the parts of it the face reads beside `state` (any mix of graph, log, query,
   * keys, synopsis; at least one). The server writes the options into the state's log as a
   * choices item: `choices_item`, and an `id` on each option.
   */
  causalState?: CausalState
  /** Shorthand, with `premise`: `causalState: {id: stateId, keys: [premise]}`. */
  stateId?: string
  /** The state: the text (or JSON) the face considers. With a causal state, its own input beside the parts read. */
  state?: unknown
  /** The question the options answer. Leave it out to have the face propose the question. */
  question?: string
  /** With stateId: the premise the options are for. The face reads it and what relates to it. */
  premise?: string
  /** At most this many options (up to 32). */
  maxChoices?: number
  /** Run on maestro-1-fast. */
  fast?: boolean
  /**
   * @deprecated The server writes the choices item; its author is the client's `agent`.
   * Ignored.
   */
  as?: string
  /** Other fields, sent as they are. */
  extra?: Record<string, unknown>
}

export interface DecideParams {
  /** The face that steers the decision: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /** The decision model that answers. Default jev-latest. */
  decoder?: string
  /**
   * A state and the parts of it the face reads beside `input` (any mix of graph, log, query,
   * keys, synopsis; at least one). The server writes each answer into the state's log as a
   * decision item: `decision_items`, in question order.
   */
  causalState?: CausalState
  /** With `rank`: the state the OR premise is in. */
  stateId?: string
  /** The state the face decides in, as text or messages. Required without a causal state. */
  input?: string | Array<Record<string, unknown>>
  /** The questions, in the decisions format. */
  questions?: DecisionQuestion[]
  /**
   * Options to pick between (from `choices`), asked as one choice question named
   * `pick`. Sent beside `questions` when both are given. Each needs a `name` (or `value`).
   */
  options?: Array<Pick<ChoiceOption, 'name' | 'description'> | {value: string; description?: string}>
  /** With `options`: the question they answer. */
  question?: string
  /** With a causal state: what the decisions written rest on (premise keys, decision, choices and option ids). */
  dependsOn?: string[]
  /**
   * With stateId: rank this OR premise's candidates instead of asking `questions`. The server
   * writes the decision, and each candidate's p is written on its edge, naming it.
   */
  rank?: string
  /** With rank: who writes the weights, as a claim names it. */
  author?: string
  /** @deprecated The older name of `author`. */
  as?: string
  fast?: boolean
  /** Other fields, sent as they are. */
  extra?: Record<string, unknown>
}

export interface SystemOneParams {
  /** The face that steers the decision: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /** The decision model that answers. Default jev-latest. */
  decoder?: string
  /** The state the face decides in, as text or structured content. Required without a causal state. */
  state?: unknown
  /** The questions, keyed by an id of your choosing (`noul`, `choice` or `score`); the answers come back under the same ids. */
  questions: Record<string, Record<string, unknown>>
  /** A state and the parts of it the face reads beside `state`; each answer is written into its log. */
  causalState?: CausalState
  /** With a causal state: what the decisions written rest on. */
  dependsOn?: string[]
  fast?: boolean
  /** Other fields, sent as they are. */
  extra?: Record<string, unknown>
}

/** The `causal_state` a call names, checked: `causalState` as given, or `stateId` with `premise` as its keys. */
function causalOf(p: {causalState?: CausalState; stateId?: string}, premise?: string): CausalState | undefined {
  if (p.causalState !== undefined && p.stateId !== undefined) throw new TypeError('Send causalState or stateId, not both.')
  let cs = p.causalState
  if (cs === undefined && p.stateId !== undefined) {
    if (premise === undefined) throw new TypeError(`${NO_PARTS} Send causalState: {id, ...parts}, or stateId with premise.`)
    cs = {id: p.stateId, keys: [premise]}
  }
  if (cs !== undefined) checkCausalState(cs)
  return cs
}

/** The option ids of the choices item the server wrote (`cho_...`), read from the state's log. */
async function optionIds(core: Core, sid: string, cho: string, options?: RequestOptions): Promise<string[] | undefined> {
  const got = await core.request<{log?: {data?: Array<Record<string, unknown>>}}>({method: 'GET', path: core.statePath(sid),
    query: {log: true, order: 'desc', limit: 20}, options})
  const entry = (got?.log?.data ?? []).find((e) => e.call_id === cho && e.type === 'function_call_output')
  if (!entry || typeof entry.output !== 'string') return undefined
  const out = JSON.parse(entry.output) as {options?: Array<{id?: string}>}
  return (out.options ?? []).map((o) => String(o.id ?? ''))
}

/** Maestro: what a face would propose, and what it would decide. Billed per call. */
export class Maestro {
  constructor(private readonly core: Core) {}

  /** A model string from its parts: `@owner~face:maestro-1/<decoder>`. */
  model(parts: ModelParts): string {
    return model(parts)
  }

  /** Faces combined with one operator: `(@a | @b)`. */
  composite(faces: FaceRef[], op: '|' | '&' | '-' | '^' = '|'): string {
    return composite(faces, op)
  }

  /**
   * The options a face would weigh, or with no question, the question it would ask. POST
   * /v1/choices. With a causal state, the face reads the parts named and the server writes the
   * options into the state's log (`choices_item`, and an `id` on each option, read back from
   * the log once; when that read fails the answer is returned without them).
   */
  async choices(params: ChoicesParams, options?: RequestOptions): Promise<ChoicesResponse> {
    if (params.stateId === undefined && params.premise !== undefined) throw new TypeError('premise names a premise of a state: send stateId too.')
    if (params.premise !== undefined) checkKey(params.premise)
    const cs = causalOf(params, params.premise)
    if (cs === undefined && params.state === undefined) throw new TypeError('Describe the state: send state, or name a causal state with causalState.')
    const body: Record<string, unknown> = {
      // in a state the model is the face and its maestro; out of one, the choices decoder too
      model: maestroModel(params.face, {fast: params.fast, decoder: cs ? undefined : CHOICES_DECODER}),
      ...(params.state !== undefined ? {state: params.state} : {}),
      ...(cs ? {causal_state: cs} : {}),
      ...(params.question !== undefined ? {instructions: params.question} : {}),
      ...(params.maxChoices !== undefined ? {max_choices: params.maxChoices} : {}),
      ...(params.extra ?? {}),
    }
    const out = await this.core.request<ChoicesResponse>({method: 'POST', path: '/v1/choices', body, checkHeld: true, options})
    const cho = (out?.causal_state as CausalStateReport | undefined)?.written?.[0]
    if (!cs || !cho || !out?.choices?.length) return out
    // the answer is paid for: a failed read of the ids never loses it
    const ids = await optionIds(this.core, cs.id, cho, options).catch(() => undefined)
    return {...out, choices_item: cho, choices: out.choices.map((c, i) => (ids?.[i] ? {...c, id: ids[i]} : c))}
  }

  /**
   * What a face would decide: probabilities, as this face. POST /v1/decisions. With a causal
   * state, the face reads the parts named and the server writes each answer into the state's
   * log (`decision_items`, in question order). With `stateId` and `rank`, an OR premise's
   * candidates are ranked and their p written (`weigh`).
   */
  async decide(params: DecideParams, options?: RequestOptions): Promise<DecisionsResponse> {
    const questions: DecisionQuestion[] = [...(params.questions ?? [])]
    if (params.options) {
      questions.push({
        type: 'choice',
        name: 'pick',
        instructions: params.question ?? 'Which of these would you pick?',
        choices: params.options.map((o, i) => {
          const r = o as {name?: unknown; value?: unknown; description?: unknown}
          const v = typeof r.name === 'string' && r.name.trim() ? r.name : typeof r.value === 'string' && r.value.trim() ? r.value : undefined
          if (v === undefined) throw new TypeError(`options[${i}] has no name: give each option a name (or value), as choices returns them.`)
          return {value: v, description: String(r.description ?? '').slice(0, 1000)}
        }),
      } as DecisionQuestion)
    }
    const m = maestroModel(params.face, {fast: params.fast, decoder: params.decoder ?? 'jev-latest'})
    if (params.rank !== undefined) {
      if (params.stateId === undefined) throw new TypeError('rank names an OR premise of a state: send stateId too.')
      if (questions.length) throw new TypeError('Send rank or questions, not both.')
      checkKey(params.rank)
      const L = new Loop(this.core, params.stateId, '', authorOf(params), undefined, undefined, undefined, {}, options)
      const w = await L.weigh(params.rank, m)
      return {...(w.response as DecisionsResponse),
        weigh: {premise: params.rank, kind: 'or', written: true, decision: w.decision, weights: Object.fromEntries(w.weights)}}
    }
    const cs = causalOf(params)
    if (params.dependsOn !== undefined && !cs) throw new TypeError('dependsOn needs a causal state: it is what the decisions written there rest on.')
    if (!cs && params.input === undefined) throw new TypeError('Describe the state: send input, or name a causal state with causalState.')
    if (cs && !questions.length) throw new HwAPIError(0, 'Nothing to decide: send questions, options or rank.')
    const body: Record<string, unknown> = {
      model: m,
      ...(params.input !== undefined ? {input: params.input} : {}),
      questions,
      ...(cs ? {causal_state: cs} : {}),
      ...(cs && params.dependsOn?.length ? {depends_on: params.dependsOn} : {}),
      ...(params.extra ?? {}),
    }
    const out = await this.core.request<DecisionsResponse>({method: 'POST', path: '/v1/decisions', body, checkHeld: true, options})
    const written = (out?.causal_state as CausalStateReport | undefined)?.written
    if (!cs || !Array.isArray(written)) return out
    // one decision written for each answered question, in order
    const ids = new Map<string, string>()
    const answered = (out.answers ?? []) as Array<{name?: string; type?: string}>
    answered.filter((a) => a.type !== 'refusal').forEach((a, i) => { if (written[i]) ids.set(String(a.name), written[i]) })
    return {...out, decision_items: questions.map((q) => ids.get(String(q.name))).filter((x): x is string => !!x)}
  }

  /**
   * What a face would decide, in the System One format: `state` and `questions` keyed by id,
   * answered by id. POST /v1/systemone. With a causal state, each answer is written into its log.
   */
  async systemone(params: SystemOneParams, options?: RequestOptions): Promise<JSONObject> {
    const cs = causalOf(params)
    if (params.dependsOn !== undefined && !cs) throw new TypeError('dependsOn needs a causal state: it is what the decisions written there rest on.')
    if (!cs && params.state === undefined) throw new TypeError('Describe the state: send state, or name a causal state with causalState.')
    const body: Record<string, unknown> = {
      model: maestroModel(params.face, {fast: params.fast, decoder: params.decoder ?? 'jev-latest'}),
      ...(params.state !== undefined ? {state: params.state} : {}),
      questions: params.questions,
      ...(cs ? {causal_state: cs} : {}),
      ...(cs && params.dependsOn?.length ? {depends_on: params.dependsOn} : {}),
      ...(params.extra ?? {}),
    }
    return this.core.request({method: 'POST', path: '/v1/systemone', body, checkHeld: true, options})
  }
}
