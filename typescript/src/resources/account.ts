import {Core, RequestOptions, seg} from '../core.js'
import type {
  AccountState,
  ApiKey,
  ApiKeyCreateParams,
  ApiKeyCreated,
  ApiKeyEditParams,
  Balance,
  JSONObject,
  Me,
  ModelList,
  ModelListParams,
  Usage,
  UsageParams,
} from '../types.js'
import type {JwtOnly} from './faces.js'

/** The models you can name, with their prices. */
export class Models {
  constructor(private readonly core: Core) {}

  /** `kind` narrows it: upstream, decision, chat or compile. */
  async list(params: ModelListParams = {}, options?: RequestOptions): Promise<ModelList> {
    return this.core.request({method: 'GET', path: '/v1/models', query: params as Record<string, never>, options})
  }
}

/** Your account, read only. Billing changes belong in the dashboard and the CLI. */
export class Account {
  constructor(private readonly core: Core) {}

  /** Who you are. */
  async me(options?: RequestOptions): Promise<Me> {
    return this.core.request({method: 'GET', path: '/auth/me', options})
  }

  /** Your plan, allowances and what is set up. */
  async state(options?: RequestOptions): Promise<AccountState> {
    return this.core.request({method: 'GET', path: '/v1/account/state', options})
  }

  /** Your credit balance. */
  async balance(options?: RequestOptions): Promise<Balance> {
    return this.core.request({method: 'GET', path: '/v1/billing/balance', options})
  }

  /** What you spent, grouped and filtered. */
  async usage(params: UsageParams = {}, options?: RequestOptions): Promise<Usage> {
    return this.core.request({method: 'GET', path: '/v1/billing/usage', query: params as Record<string, never>, options})
  }
}

/** API keys. Every method needs a login token (JWT), not an API key. */
export class Keys {
  constructor(private readonly core: Core) {}

  /** Login token only. */
  async list(options?: RequestOptions): Promise<JwtOnly<ApiKey[]>> {
    return this.core.request({method: 'GET', path: '/v1/auth/api-keys', options})
  }

  /** Login token only. The key's secret is in the answer once, and never again. */
  async create(body: ApiKeyCreateParams = {}, options?: RequestOptions): Promise<JwtOnly<ApiKeyCreated>> {
    return this.core.request({method: 'POST', path: '/v1/auth/api-keys', body, options})
  }

  /** Login token only. */
  async edit(id: string, body: ApiKeyEditParams, options?: RequestOptions): Promise<JwtOnly<JSONObject>> {
    return this.core.request({method: 'PATCH', path: `/v1/auth/api-keys/${seg(id)}`, body, options})
  }

  /** Login token only. */
  async revoke(id: string, options?: RequestOptions): Promise<JwtOnly<JSONObject>> {
    return this.core.request({method: 'DELETE', path: `/v1/auth/api-keys/${seg(id)}`, options})
  }
}
