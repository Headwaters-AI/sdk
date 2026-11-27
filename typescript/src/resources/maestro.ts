import {Core, RequestOptions} from '../core.js'
import {CHOICES_DECODER, FaceRef, ModelParts, composite, maestroModel, model} from '../model.js'
import type {ChoiceOption, ChoicesResponse, DecisionQuestion, DecisionsResponse} from '../types.js'

export interface ChoicesParams {
  /** The face that proposes: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /** In a state: its id. The face reads the state, and the options are added to it. */
  stateId?: string
  /** Out of a state: the situation, as text (or JSON). */
  state?: unknown
  /** The question the options answer. Leave it out to have the face propose the question. */
  question?: string
  /** In a state: the premise the options are for (the face is not shown its children). */
  premise?: string
  /** In a state: the premise keys and ids the face is shown in full. */
  dependsOn?: string[]
  /** At most this many options (up to 32). */
  maxChoices?: number
  /** Run on maestro-1-fast. */
  fast?: boolean
  /** Other fields, sent as they are. */
  extra?: Record<string, unknown>
}

export interface DecideParams {
  /** The face that steers the decision: `@alias`, `@owner~alias`, a composite, or a full model string. */
  face: FaceRef
  /** The decision model that answers. Default jev-latest. */
  decoder?: string
  /** In a state: its id. The decision reads the state. */
  stateId?: string
  /** Out of a state: the situation. */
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
  /** In a state: the premise keys and ids the decision is shown in full. */
  dependsOn?: string[]
  /** In a state: weigh an OR premise's candidates, writing each one's p. */
  weigh?: {premise: string; kind?: 'or'; as?: string}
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

  /** The options a face would weigh, or with no question, the question it would ask. POST /v1/choices. */
  async choices(params: ChoicesParams, options?: RequestOptions): Promise<ChoicesResponse> {
    const inState = params.stateId !== undefined
    const body: Record<string, unknown> = {
      // in a state the model is the face and its maestro; out of one, the choices decoder too
      model: maestroModel(params.face, {fast: params.fast, decoder: inState ? undefined : CHOICES_DECODER}),
      ...(inState ? {state_id: params.stateId} : {}),
      ...(params.state !== undefined ? {state: params.state} : {}),
      ...(params.question !== undefined ? {instructions: params.question} : {}),
      ...(params.premise !== undefined ? {premise: params.premise} : {}),
      ...(params.dependsOn !== undefined ? {depends_on: params.dependsOn} : {}),
      ...(params.maxChoices !== undefined ? {max_choices: params.maxChoices} : {}),
      ...(params.extra ?? {}),
    }
    return this.core.request({method: 'POST', path: '/v1/choices', body, checkHeld: true, options})
  }

  /** What a face would decide: probabilities, as this face. POST /v1/decisions. */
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
    const body: Record<string, unknown> = {
      model: maestroModel(params.face, {fast: params.fast, decoder: params.decoder ?? 'jev-latest'}),
      ...(params.input !== undefined ? {input: params.input} : {}),
      ...(params.stateId !== undefined ? {conversation: params.stateId} : {}),
      ...(questions.length ? {questions} : {}),
      ...(params.dependsOn !== undefined ? {depends_on: params.dependsOn} : {}),
      ...(params.weigh !== undefined ? {weigh: {kind: 'or', ...params.weigh}} : {}),
      ...(params.extra ?? {}),
    }
    return this.core.request({method: 'POST', path: '/v1/decisions', body, checkHeld: true, options})
  }
}
