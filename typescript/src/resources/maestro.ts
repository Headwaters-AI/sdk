import {Core, RequestOptions} from '../core.js'
import {HwAPIError} from '../errors.js'
import {CHOICES_DECODER, FaceRef, ModelParts, composite, maestroModel, model} from '../model.js'
import {Loop} from '../refine.js'
import type {ChoiceOption, ChoicesResponse, DecisionQuestion, DecisionsResponse} from '../types.js'

export interface ChoicesParams {
  /** The face that proposes: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /**
   * A state's id: its text is sent as the input state (the route reads no state), and the options
   * are written back to it as a choices item, each with an id. With `premise`, nothing is written.
   */
  stateId?: string
  /** Out of a causal state: the state, as text (or JSON). */
  state?: unknown
  /** The question the options answer. Leave it out to have the face propose the question. */
  question?: string
  /** With stateId: the premise the options are for. The face is shown the path down to it, never its children. */
  premise?: string
  /** At most this many options (up to 32). */
  maxChoices?: number
  /** Run on maestro-1-fast. */
  fast?: boolean
  /** With stateId: who writes, as a claim names it. */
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
   * A state's id: its text is sent as `input` (the route reads no state), and each answer is
   * written back as a decision item.
   */
  stateId?: string
  /** Out of a causal state: the state. */
  input?: string | Array<Record<string, unknown>>
  /** The questions, in the decisions format. */
  questions?: DecisionQuestion[]
  /**
   * Options to pick between (from `choices`), asked as one choice question named
   * `pick`. Sent beside `questions` when both are given.
   */
  options?: Array<Pick<ChoiceOption, 'name' | 'description'>>
  /** With `options`: the question they answer. */
  question?: string
  /** With stateId: what the decisions written back rest on (premise keys, decision, choices and option ids). */
  dependsOn?: string[]
  /**
   * With stateId: rank this OR premise's candidates instead of asking `questions`. The decision
   * is written back, and each candidate's p is written on its edge, naming it.
   */
  rank?: string
  /** With stateId: who writes, as a claim names it. */
  as?: string
  fast?: boolean
  /** Other fields, sent as they are. */
  extra?: Record<string, unknown>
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
   * /v1/choices. With `stateId`, the causal state's text is the input state and the options are written
   * back to it.
   */
  async choices(params: ChoicesParams, options?: RequestOptions): Promise<ChoicesResponse> {
    const inState = params.stateId !== undefined
    if (inState && params.state !== undefined) throw new TypeError('Send stateId or state, not both.')
    if (!inState && params.premise !== undefined) throw new TypeError('premise names a premise of a state: send stateId too.')
    const L = inState ? new Loop(this.core, params.stateId as string, '', params.as, undefined, undefined, undefined, {}, options) : undefined
    const inputState = L ? (params.premise !== undefined ? await L.text(params.premise, {up: true}) : await L.text()) : params.state
    const body: Record<string, unknown> = {
      // in a state the model is the face and its maestro; out of one, the choices decoder too
      model: maestroModel(params.face, {fast: params.fast, decoder: inState ? undefined : CHOICES_DECODER}),
      ...(inputState !== undefined ? {state: inputState} : {}),
      ...(params.question !== undefined ? {instructions: params.question} : {}),
      ...(params.maxChoices !== undefined ? {max_choices: params.maxChoices} : {}),
      ...(params.extra ?? {}),
    }
    const out = await this.core.request<ChoicesResponse>({method: 'POST', path: '/v1/choices', body, checkHeld: true, options})
    if (!L || params.premise !== undefined || !out?.choices?.length) return out
    const got = await this.core.request<{items?: Array<{id?: string; options?: Array<{id?: string}>}>}>({
      method: 'POST', path: this.core.statePath(L.sid, '/items'), options,
      body: {type: 'choices', model: body.model, options: out.choices.map((c) => ({name: c.name, description: c.description})),
        ...(params.question !== undefined ? {question: params.question} : {}), ...(params.as ? {as: params.as} : {})},
    })
    const item = got?.items?.[0] ?? {}
    return {...out, choices_item: item.id, choices: out.choices.map((c, i) => ({...c, id: item.options?.[i]?.id}))}
  }

  /**
   * What a face would decide: probabilities, as this face. POST /v1/decisions. With
   * `stateId`, the state's text is the input and each answer is written back as a decision
   * item (`decision_items`); with `rank` too, an OR premise's candidates are ranked and their
   * p written (`weigh`).
   */
  async decide(params: DecideParams, options?: RequestOptions): Promise<DecisionsResponse> {
    const questions: DecisionQuestion[] = [...(params.questions ?? [])]
    if (params.options) {
      questions.push({
        type: 'choice',
        name: 'pick',
        instructions: params.question ?? 'Which of these would you pick?',
        choices: params.options.map((o) => ({value: o.name, description: String(o.description ?? '').slice(0, 1000)})),
      } as DecisionQuestion)
    }
    const m = maestroModel(params.face, {fast: params.fast, decoder: params.decoder ?? 'jev-latest'})
    if (params.stateId !== undefined) {
      if (params.input !== undefined) throw new TypeError('Send stateId or input, not both.')
      if (params.extra !== undefined) throw new TypeError('extra is sent only out of a state.')
      const L = new Loop(this.core, params.stateId, '', params.as, undefined, undefined, undefined, {}, options)
      if (params.rank !== undefined) {
        if (questions.length) throw new TypeError('Send rank or questions, not both.')
        const w = await L.weigh(params.rank, m)
        return {...(w.response as DecisionsResponse),
          weigh: {premise: params.rank, kind: 'or', written: true, decision: w.decision, weights: Object.fromEntries(w.weights)}}
      }
      if (!questions.length) throw new HwAPIError(0, 'Nothing to decide: send questions, options or rank.')
      const got = await L.decided(questions as unknown as Array<Record<string, unknown>>, params.dependsOn ?? [], m, await L.text())
      return {...(got.response as DecisionsResponse), decision_items: questions.map((q) => got.ids.get(String(q.name))).filter((x): x is string => !!x)}
    }
    if (params.rank !== undefined || params.dependsOn !== undefined) throw new TypeError('rank and dependsOn need a stateId.')
    const body: Record<string, unknown> = {
      model: m,
      ...(params.input !== undefined ? {input: params.input} : {}),
      ...(questions.length ? {questions} : {}),
      ...(params.extra ?? {}),
    }
    return this.core.request({method: 'POST', path: '/v1/decisions', body, checkHeld: true, options})
  }
}
