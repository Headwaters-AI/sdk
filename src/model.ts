/**
 * Model strings: the one parameter that names what answers, on every endpoint.
 *
 *   @alice:maestro-1/choices            a face proposes options (our model answers)
 *   @alice:maestro-1/jev-latest         a face steers a decision model
 *   @dana~alice:maestro-1/<chat model> another account's face, steering a chat model
 *   (@alice | @bob):maestro-1-fast      a composite of faces
 *
 * The part before the first `/` is ours when `:maestro-N` ends it. Everything
 * after that `/` is the answering model's id, verbatim.
 */

export const MAESTROS = ['maestro-1', 'maestro-1-fast'] as const
export type Maestro = (typeof MAESTROS)[number]
export const DEFAULT_MAESTRO: Maestro = 'maestro-1'

/** The decoder /v1/choices runs: `@alice:maestro-1/choices`. */
export const CHOICES_DECODER = 'choices'

/** A face: `@alice`, `@dana~alice`, or a composite `(@a | @b)`. A string without `@` gets one. */
export type FaceRef = string

/** `alice` or `dana~alice` as a face in the grammar: `@alice`, `@dana~alice`. Anything already marked is left as it is. */
export function asFace(face: string): string {
  const f = face.trim()
  if (!f) throw new TypeError('Name the face: @alice, or @owner~alice for one shared with you.')
  return /^[@(]/.test(f) ? f : `@${f}`
}

export interface ModelParts {
  /** The face's alias. */
  face: string
  /** Its owner's username, when it is not yours: `@owner~face`. */
  owner?: string
  /** maestro-1 (the default) or maestro-1-fast. */
  maestro?: Maestro
  /** The model after the `/`: `choices`, a decision model, or a chat model. */
  decoder?: string
}

/**
 * A model string from its parts: `model({owner: "head", face: "home-cook", decoder: "chat"})`
 * is `@head~home-cook:maestro-1/chat`.
 */
export function model(parts: ModelParts): string {
  const face = parts.face.trim().replace(/^@/, '')
  if (!face) throw new TypeError('Name the face.')
  const owner = parts.owner?.trim().replace(/^@/, '')
  const up = `@${owner ? `${owner}~` : ''}${face}:${parts.maestro ?? DEFAULT_MAESTRO}`
  return parts.decoder?.trim() ? `${up}/${parts.decoder.trim()}` : up
}

/** Faces combined with one operator: `composite(["@a", "@b"])` is `(@a | @b)`. */
export function composite(faces: FaceRef[], op: '|' | '&' | '-' | '^' = '|'): string {
  if (faces.length < 2) throw new TypeError('A composite takes two faces or more.')
  return `(${faces.map(asFace).join(` ${op} `)})`
}

export interface ParsedModel {
  /** Our part, `@alice:maestro-1`, or undefined when there is none. */
  upstream?: string
  /** The face expression, `@alice` or `(@alice | @bob)`. */
  faces?: string
  maestro?: string
  /** The model after the first `/`, verbatim, or undefined. */
  downstream?: string
}

const MAESTRO_END = /:\s*(maestro-[^\s:/()@|&^~]*)\s*$/i

/** A model string taken apart. Never throws: the server judges the grammar. */
export function parseModel(raw: string): ParsedModel {
  const s = raw.trim()
  const slash = s.indexOf('/')
  const prefix = slash >= 0 ? s.slice(0, slash) : s
  const m = MAESTRO_END.exec(prefix)
  if (!m || !/^[@(]/.test(prefix.trim())) return {downstream: s || undefined}
  const faces = prefix.slice(0, m.index).trim()
  return {
    upstream: `${faces}:${m[1]}`,
    faces,
    maestro: m[1],
    downstream: slash >= 0 ? s.slice(slash + 1).trim() || undefined : undefined,
  }
}

/**
 * The model string for a face and a decoder. `face` is the face alone
 * (`@owner~face`, a composite) or a full model string, which is sent as it is.
 */
export function maestroModel(face: FaceRef, opts: {decoder?: string; fast?: boolean} = {}): string {
  const p = parseModel(face)
  if (p.upstream) {
    if (p.downstream || !opts.decoder) return face.trim()
    return `${p.upstream}/${opts.decoder}`
  }
  const up = `${asFace(face)}:${opts.fast ? 'maestro-1-fast' : DEFAULT_MAESTRO}`
  return opts.decoder ? `${up}/${opts.decoder}` : up
}
