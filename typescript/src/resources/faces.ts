import {Core, PagePromise, RequestOptions, seg} from '../core.js'
import type {
  Face,
  FaceCreateParams,
  FaceEditParams,
  FaceGetParams,
  FaceImportParams,
  FaceList,
  FaceListParams,
  FaceLockResult,
  FaceNeighborsParams,
  FacePublishResult,
  FaceShareResult,
  FaceStats,
  FaceUploadParams,
  JSONObject,
  UploadResult,
} from '../types.js'

/**
 * A method marked this way needs a login token (JWT), not an API key: the API
 * refuses it with an API key. Pass the login token as `apiKey` to call it.
 */
export type JwtOnly<T> = T & {readonly __jwtOnly?: true}

/** Faces: list, read, create, change and share them, and give them sources. */
export class Faces {
  constructor(private readonly core: Core) {}

  /**
   * Your faces. Await it for one page, or iterate it with `for await` for every
   * face on every page. `for` ranks them by fit to a task.
   */
  list(params: FaceListParams = {}, options?: RequestOptions): PagePromise<FaceList, Face> {
    return new PagePromise<FaceList, Face>(
      (cursor) => this.core.request({method: 'GET', path: '/v1/faces', query: {...(params as Record<string, never>), ...(cursor ? {cursor} : {})}, options}),
      (page) => page?.data ?? [],
      (page) => (page?.has_more === true && typeof page.next_cursor === 'string' && page.next_cursor ? page.next_cursor : undefined),
    )
  }

  /** One face, by alias or id. `owner` names the account that owns it, when it is not you. */
  async get(face: string, params: FaceGetParams = {}, options?: RequestOptions): Promise<Face> {
    return this.core.request({method: 'GET', path: `/v1/faces/${seg(face)}`, query: params as Record<string, never>, options})
  }

  /** Make a face: a name and an alias, or a composite with `formula`. */
  async create(body: FaceCreateParams, options?: RequestOptions): Promise<Face> {
    return this.core.request({method: 'POST', path: '/v1/faces', body, options})
  }

  async edit(face: string, body: FaceEditParams, options?: RequestOptions): Promise<Face> {
    return this.core.request({method: 'PATCH', path: `/v1/faces/${seg(face)}`, body, options})
  }

  /** Delete a face. Login token only. */
  async delete(face: string, options?: RequestOptions): Promise<JwtOnly<JSONObject>> {
    return this.core.request({method: 'DELETE', path: `/v1/faces/${seg(face)}`, options})
  }

  /** Who the face is shared with: the whole list, replacing the one there. Login token only. */
  async share(face: string, sharedWith: string[], options?: RequestOptions): Promise<JwtOnly<FaceShareResult>> {
    return this.core.request({method: 'PATCH', path: `/v1/faces/${seg(face)}/share`, body: {shared_with: sharedWith}, options})
  }

  /** Publish the face to every account, or unpublish it with false. Login token only. */
  async publish(face: string, published = true, options?: RequestOptions): Promise<JwtOnly<FacePublishResult>> {
    return this.core.request({method: 'PATCH', path: `/v1/faces/${seg(face)}/publish`, body: {published}, options})
  }

  /** Lock the face against changes, or unlock it with false. */
  async lock(face: string, readOnly = true, options?: RequestOptions): Promise<FaceLockResult> {
    return this.core.request({method: 'PATCH', path: `/v1/faces/${seg(face)}/lock`, body: {read_only: readOnly}, options})
  }

  /** The faces nearest to this one (or furthest, with direction). */
  async neighbors(face: string, params: FaceNeighborsParams = {}, options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'GET', path: `/v1/faces/${seg(face)}/neighbors`, query: params as Record<string, never>, options})
  }

  /** Each of your faces' counts and chat use. */
  async stats(options?: RequestOptions): Promise<FaceStats> {
    return this.core.request({method: 'GET', path: '/v1/faces/stats', options})
  }

  /** How two or more of your faces differ. */
  async diff(faces: string[], options?: RequestOptions): Promise<JSONObject> {
    return this.core.request({method: 'GET', path: '/v1/faces/diff', query: {faces: faces.join(',')}, options})
  }

  /** Upload a file as a source: a document, a thread, or a corpus of messages. */
  async upload(face: string, file: Blob, params: FaceUploadParams & {filename?: string} = {}, options?: RequestOptions): Promise<UploadResult> {
    const {filename, ...query} = params
    const form = new FormData()
    form.append('file', file, filename ?? ((file as {name?: string}).name || 'upload'))
    return this.core.request({method: 'POST', path: `/v1/faces/${seg(face)}/upload`, query: query as Record<string, never>, form, options})
  }

  /** Import a source from a URL (a page, a video, a feed). */
  async import(face: string, body: FaceImportParams, options?: RequestOptions): Promise<UploadResult> {
    return this.core.request({method: 'POST', path: `/v1/faces/${seg(face)}/import`, body, options})
  }
}
