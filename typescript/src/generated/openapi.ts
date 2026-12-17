/**
 * Generated from https://api.headwaters.ai/openapi.json by openapi-typescript (npm run gen).
 * Do not edit by hand: CI fails when this file and the schema disagree.
 */

export interface paths {
    "/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Service information
         * @description The service's name and the API version it is running. Needs no authentication.
         */
        get: operations["root__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Health check
         * @description Whether the service is up, and the version it is running: `{status: "ok", version}`. Needs
         *     no authentication.
         */
        get: operations["health_health_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign in
         * @description Sign in with an email or username (`login`) and password. Returns a session token to send as
         *     `Authorization: Bearer <token>` on later requests. A wrong login or password is a 401.
         */
        post: operations["login_with_email_auth_login_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/register-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create an account
         * @description Create an account with an email, a username and a password, and sign it in: returns a
         *     session token. The username is public and can't be changed later. An email or username already
         *     in use is a 422.
         */
        post: operations["register_with_email_auth_register_email_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresh a session token
         * @description Exchange a valid, unexpired session token for a fresh one with a new expiry. An expired
         *     token is a 401: sign in again.
         */
        post: operations["refresh_token_auth_refresh_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the signed-in account
         * @description The signed-in account's profile: its username, email and display name. Accepts a session
         *     token or an API key.
         */
        get: operations["get_me_auth_me_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change the account's email
         * @description Change the signed-in account's email. Requires the current password. A username can't be
         *     changed: sending a different one is a 422.
         */
        patch: operations["update_me_auth_me_patch"];
        trace?: never;
    };
    "/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Change the password
         * @description Change the signed-in account's password. Requires the current password; a wrong one is a
         *     403.
         */
        post: operations["change_password_auth_change_password_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request a password reset
         * @description Send a password-reset email to the address given. Always answers 200, whether or not an
         *     account uses that address, so the answer reveals nothing about who has an account.
         */
        post: operations["forgot_password_auth_forgot_password_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset the password
         * @description Set a new password with the token from the password-reset email. An unknown, used or expired
         *     token is a 422.
         */
        post: operations["reset_password_auth_reset_password_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections/requests/{request_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a connection request
         * @description A pending request from an app to connect to your account, to show for approval: which app
         *     asks, where it sends you back, what it may do and what it may spend, and when the request
         *     expires. Takes a session token only, never an API key. 404 when the request is unknown or has
         *     expired.
         */
        get: operations["read_request_v1_connections_requests__request_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Find a connection request by code
         * @description The same as getting a connection request, found by the code the user typed in (`user_code`,
         *     shown by the app). Takes a session token only. 404 when the code is unknown, already used or
         *     expired; repeated tries are rate limited.
         */
        get: operations["read_request_by_user_code_v1_connections_requests_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections/requests/{request_id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve a connection request
         * @description Approve an app's request to connect to your account. Returns `status: "approved"` and, when
         *     the app is waiting in a browser, `redirect_to`: the address to send the user back to. Takes a
         *     session token only. 409 when the request was already decided or has expired.
         */
        post: operations["approve_request_v1_connections_requests__request_id__approve_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections/requests/{request_id}/deny": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Deny a connection request
         * @description Refuse an app's request to connect to your account. Returns `status: "denied"` and, when the
         *     app is waiting in a browser, `redirect_to`. Takes a session token only. 409 when the request
         *     was already decided or has expired.
         */
        post: operations["deny_request_v1_connections_requests__request_id__deny_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List connected apps
         * @description The apps connected to your account, newest first: each with its `connection_id`, the app,
         *     how it connected, what it may do, when it connected and when it was last used. Takes a session
         *     token only.
         */
        get: operations["list_connections_v1_connections_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/connections/{connection_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Disconnect an app
         * @description Revoke an app's connection to your account, and every token it holds. Takes a session token
         *     only. 404 when no such connection is yours.
         */
        delete: operations["revoke_connection_v1_connections__connection_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/account/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the account state
         * @description The account's state in one call: its plan and subscription status, whether a card is saved,
         *     whether its first face exists, whether onboarding is complete, and its balance.
         */
        get: operations["get_account_state_v1_account_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/user/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get preferences
         * @description The account's preferences: whether inference falls back to credits when a linked ChatGPT
         *     account cannot serve it (`api_fallback`), and whether style builds run automatically, with
         *     their per-medium thresholds.
         */
        get: operations["get_user_preferences_v1_user_preferences_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update preferences
         * @description Change the account's preferences. Only the fields sent change. Returns every preference as
         *     it now stands.
         */
        patch: operations["update_user_preferences_v1_user_preferences_patch"];
        trace?: never;
    };
    "/v1/account/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview closing the account
         * @description What closing your account would delete and what it keeps, and anything that blocks it now.
         *     Changes nothing.
         */
        get: operations["preview_close_own_account_v1_account_close_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Close the account
         * @description Close your account: every face and all its content are deleted; billing and tax records are
         *     kept. `confirm` must be your username (400 otherwise). A subscription that would renew is a 409
         *     unless `cancel_subscription=true`, which cancels it first. Cannot be undone.
         */
        delete: operations["close_own_account_v1_account_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/api-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List API keys
         * @description Every API key on the account, revoked ones included, with its prefix, limits and spend. The
         *     full keys are never shown again. Takes a session token only.
         */
        get: operations["list_api_keys_v1_auth_api_keys_get"];
        put?: never;
        /**
         * Create an API key
         * @description Create an API key for programmatic access, optionally with an expiry, a spend cap and
         *     allowlists of faces and models. The full key is returned only once, in this response: store it.
         *     Takes a session token only, never an API key.
         */
        post: operations["create_api_key_v1_auth_api_keys_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/api-keys/{key_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revoke an API key
         * @description Revoke an API key: it stops working at once. It stays listed, marked `revoked`. Takes a
         *     session token only. 404 when no such key is yours.
         */
        delete: operations["revoke_api_key_v1_auth_api_keys__key_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update an API key
         * @description Change an API key's name, spend cap or allowlists, or reset what it has spent. A field left
         *     out or null is unchanged; the `clear_*` flags remove a cap or an allowlist. Takes a session
         *     token only.
         */
        patch: operations["update_api_key_v1_auth_api_keys__key_id__patch"];
        trace?: never;
    };
    "/v1/faces": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List faces
         * @description Your faces, newest first by default, a page at a time. Add faces published by others
         *     (`include_published`) or shared with you (`include_shared`), filter by tag, group, owner or
         *     text, rank by fit to a task (`for`), and ask for extra fields with `include`.
         */
        get: operations["list_faces_v1_faces_get"];
        put?: never;
        /**
         * Create a face
         * @description Create a face: its display name, a unique `alias`, and optionally what it is known for, a
         *     description, basic facts, a formula over your other faces (a composite face) and text added
         *     after its profile. A face starts empty; compile documents and threads into it. An alias you
         *     already use is a 400; reaching the plan's face limit is a 403.
         */
        post: operations["create_face_v1_faces_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get face statistics
         * @description Compile and chat usage for every face you own, in one call, keyed by face alias: compile
         *     tokens used and compiled, chat tokens and cost, and when each face last compiled.
         */
        get: operations["get_faces_stats_v1_faces_stats_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/attributes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List face attributes
         * @description Every key a face's `basic_facts` takes: what each holds, its format, and whether it is a
         *     core attribute.
         */
        get: operations["list_supported_attributes_v1_faces_attributes_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Count faces
         * @description How many faces on the platform have been compiled. A face that has never compiled is not
         *     counted.
         */
        get: operations["get_faces_count_v1_faces_count_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/diff": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Compare faces
         * @description How similar several of your faces are to one another: a symmetric matrix of similarity
         *     scores, one per pair. Needs at least two faces, all yours.
         */
        get: operations["diff_faces_v1_faces_diff_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a face
         * @description One face, yours or one you can read (published or shared with you): name it as `alias` for
         *     your own, or `<owner>:<alias>`. 404 when there is no such face you can read.
         */
        get: operations["get_face_v1_faces__face_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete a face
         * @description Delete a face, its uploaded sources and everything compiled into it; its alias becomes free
         *     again. Cannot be undone. Your account's own `me` face cannot be deleted (409).
         */
        delete: operations["delete_face_v1_faces__face_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update a face
         * @description Change a face's name, what it is known for, description, basic facts, formula, the text
         *     added after its profile, or its state. Only the fields sent change; an empty string clears a
         *     text field, and `state: null` clears the state. A locked face is a 409, except for its
         *     state. A face has one state and a state one face: a new state lets the old one go, a state
         *     that belongs to another face is a 409, and only a state's owner can give it to a face
         *     (403).
         */
        patch: operations["update_face_v1_faces__face_id__patch"];
        trace?: never;
    };
    "/v1/faces/{face_id}/neighbors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Find similar faces
         * @description The faces most (or least, with `direction=furthest`) similar to a face, best first, up to
         *     `k`. Searches your own faces, or the published ones with `scope=published`. Each `similarity`
         *     is rounded to one decimal place when either face is not yours, and rows with the same score are
         *     listed by owner and alias.
         */
        get: operations["get_face_neighbors_v1_faces__face_id__neighbors_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Set a face's groups
         * @description Replace the list of groups a face belongs to: the face ends up in exactly the groups named.
         *     Every group must be one you manage (403 otherwise).
         */
        put: operations["replace_face_groups_v1_faces__face_id__groups_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/corpus": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a face's uploaded corpus
         * @description Delete the bulk corpus uploaded to a face, every medium or only `medium`, and what it
         *     contributed to the face. Threads uploaded for compiling, documents and the face's style are
         *     kept. Cannot be undone.
         */
        delete: operations["delete_face_corpus_v1_faces__face_id__corpus_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/share": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Share a face
         * @description Set exactly which accounts a face is shared with, by username or email. An account left out
         *     loses access; `[]` stops sharing. An entry that names no account is a 404.
         */
        patch: operations["set_face_shared_with_v1_faces__face_id__share_patch"];
        trace?: never;
    };
    "/v1/faces/{face_id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Publish a face
         * @description Publish a face so every account can read it and chat with it as `<owner>:<alias>`, or
         *     unpublish it.
         */
        patch: operations["set_face_published_v1_faces__face_id__publish_patch"];
        trace?: never;
    };
    "/v1/faces/{face_id}/lock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Lock a face
         * @description Lock or unlock a face. While locked, every change to the face and its documents and threads
         *     is refused with a 409; reading it and chatting with it still work.
         */
        patch: operations["set_face_lock_v1_faces__face_id__lock_patch"];
        trace?: never;
    };
    "/v1/faces/{face_id}/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an avatar image
         * @description The face's avatar as an image (PNG or SVG), the bytes themselves. Name a version with `v`
         *     for a picture that never changes, and pick the uploaded picture over the generated one with
         *     `prefer=uploaded`. The `X-Avatar-Source` header says which was served.
         */
        get: operations["get_face_avatar_v1_faces__face_id__avatar_get"];
        put?: never;
        /**
         * Generate an avatar
         * @description Draw a new portrait of the face from what it knows and keep it as the face's avatar, as a
         *     new version. Charged to credits; the price is in `amount_charged_usd`. Pass `seed` to reproduce
         *     a particular picture.
         */
        post: operations["save_face_avatar_v1_faces__face_id__avatar_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/avatar/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Upload an avatar
         * @description Use your own picture for this face instead of a generated portrait, sent as a multipart
         *     `file` (JPEG, PNG, WebP, GIF or BMP, up to 12 MB). It is cropped to 4:5 and stored as the
         *     face's picture; the file itself is not kept. POST and PUT do the same.
         */
        put: operations["upload_face_avatar_v1_faces__face_id__avatar_upload_put"];
        /**
         * Upload an avatar
         * @description Use your own picture for this face instead of a generated portrait, sent as a multipart
         *     `file` (JPEG, PNG, WebP, GIF or BMP, up to 12 MB). It is cropped to 4:5 and stored as the
         *     face's picture; the file itself is not kept. POST and PUT do the same.
         */
        post: operations["upload_face_avatar_v1_faces__face_id__avatar_upload_post"];
        /**
         * Remove an uploaded avatar
         * @description Remove the picture uploaded for this face, so it shows its generated avatar again. Answers
         *     204.
         */
        delete: operations["delete_face_avatar_upload_v1_faces__face_id__avatar_upload_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/avatars": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List avatar versions
         * @description Every stored version of the face's generated avatar, newest first: metadata only. Fetch a
         *     picture with `GET /v1/faces/{face_id}/avatar?v=<version>`.
         */
        get: operations["list_face_avatars_v1_faces__face_id__avatars_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload a source file
         * @description Create a compile document or thread on a face from an uploaded text file. `type` says what
         *     the file is: a document (text, PDF or Word), a `Speaker: message` transcript, a JSON array of
         *     messages, or JSONL messages split into several threads. Audio and video are refused (415).
         *     Nothing compiles until you call `make`.
         */
        post: operations["upload_face_source_file_v1_faces__face_id__upload_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/models": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List models
         * @description The models you can call, with their prices as charged. By default the maestros and the chat
         *     models; `kind` selects decision, compile or image models too.
         */
        get: operations["list_supported_models_v1_models_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List media
         * @description Every medium a client may declare: the kinds of writing (email, essay, conversation and the
         *     rest) a document, a thread or a request can name as `medium`.
         */
        get: operations["list_media_v1_media_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/chat/completions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Chat completions
         * @description Chat with a face in OpenAI's Chat Completions format: the request and the response, streamed or not, take that API's standard shape. Set `model` to `@<owner>~<face>:maestro-1/<model>`, or a composite of faces in place of the face: the face steers the reply and `<model>`, a chat model from `GET /v1/models`, writes it. Without a face, the default face `@seed` steers. Charged to credits or your plan's allowance.
         */
        post: operations["_chat_completions_route_v1_chat_completions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/documents/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List document compile statuses
         * @description The compile status of every compile document, one row each: what `GET
         *     /v1/compile/documents/{doc_id}?status_only=true` answers, for all of them. Filter to one face
         *     with `alias`.
         */
        get: operations["list_compile_document_status_v1_compile_documents_status_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List thread compile statuses
         * @description The compile status of every compile thread, one row each: what `GET
         *     /v1/compile/threads/{thread_id}?status_only=true` answers, for all of them. Filter to one face
         *     with `alias`.
         */
        get: operations["list_compile_thread_status_v1_compile_threads_status_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List threads
         * @description Every compile thread across your faces, without their messages. Filter to one face with
         *     `alias`.
         */
        get: operations["list_compile_threads_v1_compile_threads_get"];
        put?: never;
        /**
         * Start an interview thread
         * @description Start an interview on a face: a thread in which an interviewer asks questions and the person
         *     answers, so the face can be compiled from the answers. Returns the thread and its opening
         *     question. The interviewer is charged to credits, or runs on a linked ChatGPT account on the
         *     Connect plan.
         */
        post: operations["start_compile_thread_v1_compile_threads_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads/{thread_id}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Answer in an interview thread
         * @description Send the person's answer to an interview thread and get the interviewer's next question.
         */
        post: operations["send_compile_message_v1_compile_threads__thread_id__messages_post"];
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Replace a thread's messages
         * @description Replace every message in a thread, for instance to correct an uploaded transcript before it
         *     compiles. Returns the thread as it now stands. A locked thread is a 409.
         */
        patch: operations["set_compile_thread_messages_v1_compile_threads__thread_id__messages_patch"];
        trace?: never;
    };
    "/v1/compile/threads/{thread_id}/make": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compile a thread
         * @description Compile a thread into its face. Returns 202 at once with `status: "queued"`; poll the thread
         *     for `status` and `progress`. Send `{"rush": true}` to start at once at the rush rate. Refused
         *     with a 400 when it cannot be compiled (`compilable` is false), a 402 when the balance cannot
         *     pay, and a 409 while it is already compiling.
         */
        post: operations["make_compile_thread_v1_compile_threads__thread_id__make_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads/{thread_id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause a thread compile
         * @description Pause a running compile. Progress is kept; resume with `POST
         *     /v1/compile/threads/{thread_id}/make`.
         */
        post: operations["pause_compile_thread_v1_compile_threads__thread_id__pause_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads/{thread_id}/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset a thread compile
         * @description Clear a thread's compile progress so it compiles from the start. Its messages are kept; call
         *     `make` to compile again.
         */
        post: operations["reset_compile_thread_v1_compile_threads__thread_id__reset_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/threads/{thread_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a thread
         * @description One compile thread with its messages and compile status. With `status_only=true`, only the
         *     status fields, for polling.
         */
        get: operations["get_compile_thread_v1_compile_threads__thread_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete a thread
         * @description Delete a compile thread and remove what it contributed to its face.
         */
        delete: operations["delete_compile_thread_v1_compile_threads__thread_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update a thread
         * @description Change a thread's label, the medium it is read as, or both. Only the fields sent change;
         *     `medium: null` clears the medium you set.
         */
        patch: operations["update_compile_thread_v1_compile_threads__thread_id__patch"];
        trace?: never;
    };
    "/v1/compile/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List documents
         * @description Every compile document across your faces, with its text and compile status. Filter to one
         *     face with `alias`.
         */
        get: operations["list_compile_documents_v1_compile_documents_get"];
        put?: never;
        /**
         * Add a document
         * @description Add a text document to a face, to compile from. The token count is a preview: nothing is
         *     charged until it compiles. Say what the text is with `medium`, and whether the face wrote it
         *     (`first-person`) or it is about the face (`third-person`).
         */
        post: operations["submit_compile_document_v1_compile_documents_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/documents/{doc_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a document
         * @description One compile document with its text and compile status. With `status_only=true`, only the
         *     status fields, for polling.
         */
        get: operations["get_compile_document_v1_compile_documents__doc_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete a document
         * @description Delete a compile document and remove what it contributed to its face.
         */
        delete: operations["delete_compile_document_v1_compile_documents__doc_id__delete"];
        options?: never;
        head?: never;
        /**
         * Edit a document
         * @description Change a document's label, text, perspective or medium. A change to the text makes a new
         *     revision, which a later compile reads.
         */
        patch: operations["edit_compile_document_v1_compile_documents__doc_id__patch"];
        trace?: never;
    };
    "/v1/compile/documents/{doc_id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause a document compile
         * @description Pause a running compile. Progress is kept; resume with `POST
         *     /v1/compile/documents/{doc_id}/make`.
         */
        post: operations["pause_compile_document_v1_compile_documents__doc_id__pause_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/documents/{doc_id}/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset a document compile
         * @description Clear a document's compile progress so it compiles from the start. Its text is kept; call
         *     `make` to compile again.
         */
        post: operations["reset_compile_document_v1_compile_documents__doc_id__reset_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/documents/{doc_id}/make": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compile a document
         * @description Compile a document into its face. Returns 202 at once with `status: "queued"`; poll the
         *     document for `status` and `progress`. Send `{"rush": true}` to start at once at the rush rate.
         *     Refused with a 400 when it cannot be compiled (`compilable` is false), a 402 when the balance
         *     cannot pay, and a 409 while it is already compiling.
         */
        post: operations["make_compile_document_v1_compile_documents__doc_id__make_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/compile/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get compile activity
         * @description What is compiling on the account right now, grouped by face, with each source's status,
         *     progress and scheduled start. An idle account answers with empty lists. Paused sources are
         *     listed apart, in `paused`.
         */
        get: operations["compile_activity_v1_compile_activity_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/llm-costs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List model prices
         * @description Every model with its price as charged, and your own all-time usage and spend on each.
         */
        get: operations["get_llm_costs_v1_billing_llm_costs_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the balance
         * @description The account's credit balance in USD, whether it is frozen, and whether a card is saved.
         */
        get: operations["get_balance_v1_billing_balance_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List usage
         * @description Your usage, totalled by one dimension (`group_by`: API key, face, model or date) and
         *     filtered by any of them and a date range. Returns a row per group and the totals.
         */
        get: operations["get_usage_query_v1_billing_usage_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/topup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Top up the balance
         * @description Charge a saved card and add the amount to the balance. Needs a saved card; the minimum is
         *     $1.00, in whole cents. The same amount again within a short window is a 409 unless
         *     `allow_duplicate` is true.
         */
        post: operations["topup_balance_v1_billing_topup_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/card-setup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Save a card
         * @description Start saving a card: returns a `checkout_url` for the payment page where the user enters it.
         *     Nothing is charged. Earlier cards stay saved; `make_default` (default true) makes the new one
         *     the card renewals and top-ups charge.
         */
        post: operations["create_card_setup_session_v1_billing_card_setup_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/payment-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List saved cards
         * @description The saved cards (brand, last 4 digits, expiry) and which one is the default: the card the
         *     subscription renews on and a top-up charges unless it names another.
         */
        get: operations["list_payment_methods_v1_billing_payment_methods_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/payment-methods/{payment_method_id}/default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set the default card
         * @description Make a saved card the default. The next renewal, and every top-up that names no card,
         *     charges it. Returns the saved cards.
         */
        post: operations["set_default_payment_method_v1_billing_payment_methods__payment_method_id__default_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/payment-methods/{payment_method_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a saved card
         * @description Remove a saved card. Removing the default makes the newest other card the default. The last
         *     card cannot be removed while a paid subscription renews on it (409): add another card first, or
         *     cancel the subscription.
         */
        delete: operations["remove_payment_method_v1_billing_payment_methods__payment_method_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/subscription": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the subscription
         * @description The account's plan and subscription status, its face count against the plan's limit, the
         *     renewal date, and the plan's allowances and pay-as-you-go rates.
         */
        get: operations["get_subscription_status_v1_billing_subscription_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/rates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List rates and limits
         * @description Every price and limit a caller pays or runs into: the maestro and compile rates, each plan's
         *     monthly price and allowances, and the input limits on chat and decisions. Per-model token
         *     prices are in `GET /v1/models`. Needs no authentication.
         */
        get: operations["get_rates_v1_rates_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Open the payment page
         * @description Start a first subscription to Connect ($17/month) or Pro ($49/month): returns a
         *     `checkout_url` for the payment page to send the user to. An account that already subscribes
         *     changes plan with `POST /v1/billing/subscription/plan` instead (409).
         */
        post: operations["create_checkout_session_v1_billing_checkout_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/subscription/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Change the plan
         * @description Switch an existing subscription between Connect and Pro. The change is prorated and the new
         *     allowances apply at once, charged to the saved card. Without a subscription, use `POST
         *     /v1/billing/checkout`.
         */
        post: operations["change_plan_v1_billing_subscription_plan_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/invoices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List invoices
         * @description The account's invoices and receipts: date, amount, status, what each was for, and a link to
         *     each.
         */
        get: operations["list_invoices_v1_billing_invoices_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Buy credits
         * @description Buy credits once, $5 by default and adjustable up to $10,000 on the payment page: returns a
         *     `checkout_url`. The first purchase activates the credit account; it can be used again any time
         *     to add more.
         */
        post: operations["activate_account_v1_billing_activate_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/subscription/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel the subscription
         * @description Cancel the subscription at the end of the current period. The paid plan stays in effect
         *     until `current_period_end`.
         */
        post: operations["cancel_subscription_v1_billing_subscription_cancel_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/billing/subscription/reactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Resume the subscription
         * @description Undo a cancellation that has not yet taken effect, so the subscription renews as before.
         */
        post: operations["reactivate_subscription_v1_billing_subscription_reactivate_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Messages
         * @description Chat with a face in Anthropic's Messages format: the request and the response, streamed or not, take that API's standard shape. Set `model` to `@<owner>~<face>:maestro-1/<model>`, or a composite of faces in place of the face: the face steers the reply and `<model>`, a chat model from `GET /v1/models`, writes it. Without a face, the default face `@seed` steers. Charged to credits or your plan's allowance.
         */
        post: operations["_messages_route_v1_messages_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/responses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Responses
         * @description Chat with a face in OpenAI's Responses format: the request and the response, streamed or not, take that API's standard shape. Set `model` to `@<owner>~<face>:maestro-1/<model>`, or a composite of faces in place of the face: the face steers the reply and `<model>`, a chat model from `GET /v1/models`, writes it. Without a face, the default face `@seed` steers. On the Connect plan with a linked ChatGPT account, eligible models run on that account at no charge.
         */
        post: operations["_responses_route_v1_responses_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a group
         * @description Create a group of faces, with a name and optionally a description and a protocol (free text,
         *     often a diagram, for how its faces work together). You become its manager. An empty name is a
         *     400.
         */
        post: operations["create_group_v1_groups_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List your groups
         * @description Every group you manage or belong to, including your personal group.
         */
        get: operations["list_my_groups_v1_me_groups_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups/{group_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a group
         * @description One group: its name, description, protocol, tags and member count. Visible to its manager
         *     and members; anyone else gets a 404.
         */
        get: operations["get_group_v1_groups__group_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete a group
         * @description Delete a group. Its faces are not deleted, only their membership in it. Only the manager can
         *     delete it (403).
         */
        delete: operations["delete_group_v1_groups__group_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update a group
         * @description Change a group's name, description or protocol. Only the fields sent change; an empty string
         *     clears the description or protocol. Only the manager can update it (403).
         */
        patch: operations["update_group_v1_groups__group_id__patch"];
        trace?: never;
    };
    "/v1/groups/{group_id}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List group members
         * @description The faces in a group. A face you can no longer read (deleted, unpublished or no longer
         *     shared) stays listed with `reachable: false` and the reason.
         */
        get: operations["list_group_members_v1_groups__group_id__members_get"];
        put?: never;
        /**
         * Add group members
         * @description Add one face (`face_id`) or several (`face_ids`) to a group, each as a face id or
         *     `<owner>:<alias>`. A face must be yours, published, or shared with you. Only the manager can
         *     add members (403).
         */
        post: operations["add_group_members_v1_groups__group_id__members_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups/{group_id}/members/{face_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a group member
         * @description Remove a face from a group. The manager can remove any member; a member can remove itself.
         *     404 when the face is not in the group.
         */
        delete: operations["remove_group_member_v1_groups__group_id__members__face_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups/{group_id}/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List group tags
         * @description A group's tags. Visible to its manager and members.
         */
        get: operations["list_group_tags_v1_groups__group_id__tags_get"];
        /**
         * Set group tags
         * @description Replace a group's tags with the list given (lowercased, at most 32). Only the manager can
         *     change them (403).
         */
        put: operations["set_group_tags_v1_groups__group_id__tags_put"];
        /**
         * Add group tags
         * @description Add tags to a group, keeping the ones it has. Adding one it already has changes nothing;
         *     more than 32 in all is a 400. Only the manager can change them (403).
         */
        post: operations["add_group_tags_v1_groups__group_id__tags_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups/{group_id}/tags/{tag}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a group tag
         * @description Remove one tag from a group. Only the manager can change them (403).
         */
        delete: operations["remove_group_tag_v1_groups__group_id__tags__tag__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List your tags
         * @description Every tag on any of your faces, sorted, each once.
         */
        get: operations["list_my_tags_v1_me_tags_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List face tags
         * @description A face's tags.
         */
        get: operations["list_tags_v1_faces__face_id__tags_get"];
        /**
         * Set face tags
         * @description Replace a face's tags with the list given (lowercased, at most 32).
         */
        put: operations["set_tags_v1_faces__face_id__tags_put"];
        /**
         * Add face tags
         * @description Add tags to a face, keeping the ones it has. Adding one it already has changes nothing; more
         *     than 32 in all is a 400.
         */
        post: operations["add_tags_v1_faces__face_id__tags_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/tags/{tag}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a face tag
         * @description Remove one tag from a face.
         */
        delete: operations["remove_tag_v1_faces__face_id__tags__tag__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{username}/follow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Follow an account
         * @description Follow an account. Following one you already follow succeeds and changes nothing. Returns
         *     where the relationship stands and the account's counts.
         */
        post: operations["follow_account_v1_users__username__follow_post"];
        /**
         * Unfollow an account
         * @description Stop following an account. Unfollowing one you do not follow succeeds and changes nothing.
         *     Returns where the relationship stands and the account's counts.
         */
        delete: operations["unfollow_account_v1_users__username__follow_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{username}/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List followed accounts
         * @description The accounts an account follows, a page at a time, ordered by username, with that account's
         *     counts.
         */
        get: operations["list_following_v1_users__username__following_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{username}/followers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List followers
         * @description The accounts following an account, a page at a time, ordered by username, with that
         *     account's counts.
         */
        get: operations["list_followers_v1_users__username__followers_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{username}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an account
         * @description One account's public profile: username, display name, description, when it joined, its
         *     follow counts, and whether you follow it.
         */
        get: operations["get_account_v1_users__username__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/identities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List a face's identities
         * @description The names, emails, phone numbers and handles set on a face of yours, oldest first.
         */
        get: operations["list_identities_v1_faces__face_id__identities_get"];
        put?: never;
        /**
         * Add an identity to a face
         * @description Say that a name, email, phone number or handle means this face of yours, so a lookup of it
         *     finds the face. `kind` is `name`, `email`, `phone` (international form, `+` and the country
         *     code) or `handle`. The value is stored normalized (emails, handles and names lowercased) and
         *     returned that way. A value already set on another of your faces is a 409 naming it: a value
         *     means one face. Setting one already on this face changes nothing.
         */
        post: operations["add_identity_v1_faces__face_id__identities_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/identities/{kind}/{value}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove an identity
         * @description Take a name, email, phone number or handle off a face of yours. 404 when it is not set on
         *     it.
         */
        delete: operations["remove_identity_v1_faces__face_id__identities__kind___value__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/identities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Find a face by identity
         * @description Which of your faces a value means, as `@you~face`. Only your own faces and the identities
         *     you set are searched; an empty list when none.
         */
        get: operations["resolve_identity_v1_identities_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/things": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List a state's things
         * @description The things a state's premises name as `#handle`, each with the keys that name it, its
         *     versions (oldest first) and the locations you can see: the shared ones and your own.
         */
        get: operations["list_things_v1_states__state_id__things_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/things/{handle}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add a thing's version
         * @description Record a new version of a thing. Every premise that names it and was read against an
         *     earlier version is open again (`reopened`) until it is read again. The current version
         *     again writes nothing. Answers as a write to the state does, with `version`.
         */
        post: operations["add_version_v1_states__state_id__things__handle__versions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/things/{handle}/locations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add a thing's location
         * @description Say where a thing lives: shared with everyone who can read the state, or your own (a
         *     path on your machine), which no one else sees. The same uri and sharing again returns the
         *     one already there. 409 past 20 of yours for one thing, or 1000 in the state.
         */
        post: operations["add_location_v1_states__state_id__things__handle__locations_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/things/{handle}/locations/{location_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a thing's location
         * @description Take a location off: one of your own, or, as the state's owner, a shared one. 404 when
         *     there is no such location you may take off.
         */
        delete: operations["remove_location_v1_states__state_id__things__handle__locations__location_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List your grants
         * @description What you allowed: each grant's URI prefix, its access and its credential name.
         */
        get: operations["list_grants_v1_grants_get"];
        /**
         * Make or replace a grant
         * @description Allow `read` or `read_write` on every source whose URI starts with `uri_prefix`. A prefix has
         *     one grant: sending it again replaces it.
         */
        put: operations["put_grant_v1_grants_put"];
        post?: never;
        /**
         * Remove a grant
         * @description Remove your grant on a prefix. 404 when you have none there.
         */
        delete: operations["delete_grant_v1_grants_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/grants/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The access you hold on a URI
         * @description The access you hold on one source: the grant with the longest prefix of its URI, or
         *     `access: null` when none covers it.
         */
        get: operations["resolve_grant_v1_grants_resolve_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/sources/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Report a source's version
         * @description Say a source is now at a version. Every premise of your open states with a ref to exactly
         *     this URI at another version is open again, and listed. A prefix never matches.
         */
        post: operations["report_v1_sources_report_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/oauth/openai/device/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start linking a ChatGPT account
         * @description Start linking your ChatGPT account, so eligible models run on it at no charge (Connect
         *     plan). Returns a `user_code` and a `verification_uri` to enter it at; then poll `POST
         *     /v1/oauth/openai/device/poll`. A 422 with `error: "device_auth_not_enabled"` means device
         *     sign-in is off on that account, with a `settings_url` to turn it on.
         */
        post: operations["start_device_auth_v1_oauth_openai_device_start_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/oauth/openai/device/poll": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Check a ChatGPT link
         * @description Check whether the user has finished signing in. `status` is `pending` (poll again after the
         *     interval), `completed` (the account is linked) or `expired` (start again).
         */
        post: operations["poll_device_auth_v1_oauth_openai_device_poll_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/oauth/openai/device/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel linking a ChatGPT account
         * @description Abandon a sign-in started with `device/start`, for instance when the user cancels. Succeeds
         *     even when it has already expired or finished. Answers 204.
         */
        post: operations["cancel_device_auth_v1_oauth_openai_device_cancel_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/oauth": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List linked accounts
         * @description The model provider accounts linked to your account, with when each was linked.
         */
        get: operations["list_connected_providers_v1_oauth_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/oauth/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Unlink an account
         * @description Unlink a model provider account. Answers 204, also when nothing was linked.
         */
        delete: operations["disconnect_provider_v1_oauth__provider__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/style/builds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List style builds
         * @description A face's style builds, newest first (by default only the latest), to find a build again when
         *     its `job_id` was lost.
         */
        get: operations["list_builds_v1_style_builds_get"];
        put?: never;
        /**
         * Build a style
         * @description Build a face's style, its way of writing in each medium, from threads and documents uploaded
         *     to it. Runs in the background: returns a `job_id` at once (202); poll `GET
         *     /v1/style/builds/{job_id}`. When it finishes the face has a new active style per medium, and
         *     the one it replaced is kept for `revert`.
         */
        post: operations["start_build_v1_style_builds_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/style/builds/{job_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a style build
         * @description One style build: its status (`queued`, `intake`, `analyzing`, `applying`, `done` or
         *     `failed`), the media it covers, its progress, and when done its report. A failed build carries
         *     `error` and `error_code`.
         */
        get: operations["get_build_v1_style_builds__job_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/style/versions/{self_face}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List style versions
         * @description The styles kept for a face, per medium: the active one and the one before it, and whether a
         *     revert is possible now.
         */
        get: operations["list_style_versions_v1_style_versions__self_face__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/style/versions/revert": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Revert a style
         * @description Go back one step: make active again the style the face had in a medium before its last
         *     build. Send `self_face`, and `medium` unless the face has a single style (409 otherwise).
         *     Reverting again returns to where you were.
         */
        post: operations["revert_style_version_v1_style_versions_revert_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/style/faces/{self_face}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete a style
         * @description Delete a face's style builds and their versions, or only one medium's with `medium`. On a
         *     face with several, deleting all of them needs `all=true` (409 otherwise). What the face learned
         *     from its sources, and the sources themselves, are kept.
         */
        delete: operations["purge_style_v1_style_faces__self_face__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/benchmark/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List benchmarks
         * @description Your benchmark runs, newest first, optionally for one face.
         */
        get: operations["list_runs_v1_benchmark_runs_get"];
        put?: never;
        /**
         * Start a benchmark
         * @description Benchmark a face you own against a reference model. Runs in the background: returns the run
         *     at once (202); poll `GET /v1/benchmark/runs/{run_id}`. Send `dry_run: true` for the credit
         *     estimate only, and `max_spend_usd` to cap the spend.
         */
        post: operations["start_run_v1_benchmark_runs_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/benchmark/runs/{run_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a benchmark
         * @description One benchmark run: its status (`queued`, `running`, `done` or `failed`), progress, and when
         *     done a summary of the result.
         */
        get: operations["get_run_v1_benchmark_runs__run_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/benchmark/runs/{run_id}/results": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get benchmark results
         * @description A finished benchmark's result: the winner, the gap and its interval, by length and by
         *     medium. 409 while the run is still going.
         */
        get: operations["get_results_v1_benchmark_runs__run_id__results_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/fidelity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start a fidelity run
         * @description Start a fidelity run on a face you own: ten blind turns, scored out of 10. Each turn you
         *     send a message, see two answers, and pick the one that sounds more like the person. Refused up
         *     front when the balance cannot cover the part paid from credits.
         */
        post: operations["start_fidelity_v1_faces__face_id__fidelity_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/fidelity/{run_id}/turns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a fidelity turn
         * @description Send this turn's message. Returns two answers, `a` and `b`, in random order: one is the
         *     face's.
         */
        post: operations["fidelity_turn_v1_fidelity__run_id__turns_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/fidelity/{run_id}/turns/{n}/choice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pick a fidelity answer
         * @description Pick `a` or `b` for a turn, and accept it or send a correction. Returns the turn's score;
         *     after the tenth turn the run's score is saved on the face.
         */
        post: operations["fidelity_choice_v1_fidelity__run_id__turns__n__choice_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/fidelity/{run_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a fidelity run
         * @description A run's progress, its turns and, once finished, its score. Which answer was the face's is
         *     shown only after the run is finished.
         */
        get: operations["get_fidelity_run_v1_fidelity__run_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/fidelity/{run_id}/save-thread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Save a fidelity run as a thread
         * @description Save a finished run's conversation as a thread on the face, so it can be compiled. Each turn
         *     becomes your message and the reply you settled on: your correction where you made one,
         *     otherwise the answer you accepted.
         */
        post: operations["save_fidelity_thread_v1_fidelity__run_id__save_thread_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/decisions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Decisions
         * @description A face answers decision questions in OpenAI's Decisions format: `input` and an array of
         *     `questions`, answered in order. `model` is `@<owner>~<face>:maestro-1/<decision model>`, a
         *     composite such as `(@you~a | @you~b):maestro-1/<decision model>` (operators `|` `&` `-` `^`),
         *     or a decision model alone, which the default face `@seed` steers; `maestro-1-fast` answers
         *     sooner. The decision models are listed by `GET /v1/models?kind=decision`.
         */
        post: operations["decisions_v1_decisions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/systemone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * System One decisions
         * @description A face answers decision questions in the System One format: `state` and `questions` keyed by
         *     id, answered by id. `model` is as on `POST /v1/decisions`; a decision model that answers only
         *     in OpenAI's Decisions format is served there only.
         */
        post: operations["systemone_v1_systemone_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/choices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Choices
         * @description A face proposes the options for a decision: up to `max_choices` options, each a `name` and a
         *     `description`, strongest first, ready to use as a choice question's options. `model` is
         *     `@<owner>~<face>:maestro-1` or a composite of faces; send the state as `state` and the
         *     question as `instructions`. Without a question, returns the question the face would ask. A face
         *     compiled without what choices need is a 409, and nothing is charged.
         */
        post: operations["choices_v1_choices_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List states
         * @description Your open, unexpired states and those shared with you by name, newest first, a page at a
         *     time. `q` searches names and descriptions. Each says its `owner` and your `access` (`owner`
         *     or `write`). A state shared with every account, or published, is read by its id.
         */
        get: operations["list_states_v1_states_get"];
        put?: never;
        /**
         * Create a state
         * @description Open a state: a shared record of a piece of work, its goals, premises, decisions and
         *     messages, that clients read and write. `name` and `description` are optional text for finding
         *     it again. Add its items with `POST /v1/states/{state_id}/items`. Any other field is a 422 that
         *     names it.
         */
        post: operations["create_state_v1_states_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a state
         * @description A state: its name, description, status and expiry, and the parts of it you name. The
         *     parts are the graph (every premise in force, computed by replaying the log), the log, a
         *     query, a set of keys and the synopsis; with none named, the graph. 404 when it is not yours
         *     or has expired, or when a key is not a premise or `at` is not in the log.
         */
        get: operations["get_state_v1_states__state_id__get"];
        put?: never;
        post?: never;
        /**
         * Close a state
         * @description Close a state: it takes no more writes and is no longer returned (404). Its items are
         *     deleted when it expires.
         */
        delete: operations["close_state_v1_states__state_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update a state
         * @description Set a state's `name`, `description` or both. A field left out is unchanged; null or ""
         *     clears it. Returns the state.
         */
        patch: operations["update_state_v1_states__state_id__patch"];
        trace?: never;
    };
    "/v1/states/{state_id}/fork": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Fork a state
         * @description Copy a state as it stood at a log item into a new state, with a fresh expiry and no
         *     tasks. Without `at`, everything is copied. The original is unchanged. 422 for an `at` that is
         *     not in its history, or that is inside one write: the 422 names the write's last item, which is
         *     where to fork.
         */
        post: operations["fork_state_v1_states__state_id__fork_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List state history
         * @description Every write to a state, in order, a page at a time: each premise reading, rename, deletion,
         *     task, decision, choices item and message. Every page ends with the premises in force now, in
         *     `premises`.
         */
        get: operations["state_history_v1_states__state_id__history_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/synopsis": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a state synopsis
         * @description What to do next in a state: the next goal to work on, what blocks it (each with its action:
         *     test, decide, ask, expand or reopen), what changed since a log item, the outline under each
         *     goal, and all of it as short text.
         */
        get: operations["state_synopsis_v1_states__state_id__synopsis_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/share": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Share a state
         * @description Set exactly who a state is shared with: they can read it, write its items and task its
         *     premises, and fork it. Each entry is a username or an email of an existing account, or `*`
         *     for every account. Send the complete list every time: anyone left out loses access at once,
         *     and their tasks on it are released; `[]` stops sharing. An entry that names no account is a
         *     404 naming it, and nothing is written. Only the state's owner may share it; they cannot share
         *     it with themselves (400). Returns the state, with `shared_with` as usernames.
         */
        patch: operations["share_state_v1_states__state_id__share_patch"];
        trace?: never;
    };
    "/v1/states/{state_id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Publish a state
         * @description Publish a state so every account can read and fork it, or withdraw it. A published state
         *     is read by its id; it is not listed. Only its owner may publish it. Returns the state.
         */
        patch: operations["publish_state_v1_states__state_id__publish_patch"];
        trace?: never;
    };
    "/v1/states/{state_id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Watch a state live
         * @description A live stream (server-sent events) of the writes to a state you can read: each write is an
         *     `items` event naming the new items (`first`, `last`, as `ci_<n>` ids), how many, and the
         *     `author` account. Read the state again to see them. A comment line every 15 seconds keeps
         *     the connection open; access is checked again then and with every event, and when you can no
         *     longer read the state the stream sends `closed` with the reason and ends. A stream ends after
         *     an hour with `closed` (`reconnect`). 404 when you cannot read the state; 429 when your
         *     account already holds 10 streams open.
         */
        get: operations["state_events_v1_states__state_id__events_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read items
         * @description Read a state's items: the whole state, one premise's branch (`key`), or the premises that
         *     best match a search (`query`). `format` picks the form: an outline for a person (`text`), the
         *     input state, as a model should read it (`context`, what a client sends to decisions, choices or
         *     chat), every item with its fields (`json`), `problog` or `dot`.
         */
        get: operations["get_items_v1_states__state_id__items_get"];
        put?: never;
        /**
         * Add items
         * @description Add an item to a state, or up to 20 as `{"items": [...]}`, written in order and all or none
         *     (a later item may name an earlier one). An item is a premise, a message, a decision the client
         *     made, or choices it was given. A premise key that exists is a 409. Returns the items written
         *     and every status the write changed.
         */
        post: operations["add_items_v1_states__state_id__items_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/items/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete an item
         * @description Delete a premise and its edges. The history keeps them; no other status changes. 404 when no
         *     premise has the key.
         */
        delete: operations["delete_item_v1_states__state_id__items__key__delete"];
        options?: never;
        head?: never;
        /**
         * Edit an item
         * @description Change a premise: only the fields sent change. Rename it, change its value, status or role,
         *     move it under another parent, or record a test's result (`status` with `evidence`). Messages,
         *     decisions and choices are records and are never edited (422). 404 when no premise has the key.
         */
        patch: operations["edit_item_v1_states__state_id__items__key__patch"];
        trace?: never;
    };
    "/v1/states/{state_id}/task": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Task a branch
         * @description Task a premise and everything under it for an agent, for `ttl_seconds` (default 30
         *     minutes): a write into it by anyone else is a 409. Tasking it again renews the task.
         */
        post: operations["task_v1_states__state_id__task_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Release a task
         * @description Release the tasks on a premise, or only those one agent holds. 404 when no task holds on
         *     it.
         */
        post: operations["release_v1_states__state_id__release_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{state_id}/release-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Release an agent's tasks
         * @description Release every task an agent holds in a state. Without `agent`, the agent named by the
         *     `X-Headwaters-Agent` header.
         */
        post: operations["release_all_v1_states__state_id__release_all_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * APIKeyListResponse
         * @description An API key, without the key itself.
         */
        APIKeyListResponse: {
            /**
             * Id
             * @description The key's id.
             */
            id: string;
            /**
             * Key Prefix
             * @description The start of the key, to recognise it by.
             */
            key_prefix: string;
            /**
             * Name
             * @description The key's label, or null.
             */
            name: string | null;
            /**
             * Created At
             * Format: date-time
             * @description When the key was created.
             */
            created_at: string;
            /**
             * Last Used At
             * @description When the key was last used, or null if never.
             */
            last_used_at: string | null;
            /**
             * Expires At
             * @description When the key expires, or null if it never does.
             */
            expires_at: string | null;
            /**
             * Revoked
             * @description True once the key has been revoked: it no longer works.
             */
            revoked: boolean;
            /**
             * Budget Usd
             * @description The key's lifetime spend cap in USD, or null for none.
             */
            budget_usd: number | null;
            /**
             * Spent Usd
             * @description What the key has spent, in USD.
             */
            spent_usd: number;
            /**
             * Allowed Face Ids
             * @description The faces this key may use, by alias; null for all of yours.
             */
            allowed_face_ids: string[] | null;
            /**
             * Allowed Llm Models
             * @description The models this key may call; null for all.
             */
            allowed_llm_models: string[] | null;
        };
        /**
         * AccountClosePreview
         * @description What closing the account would delete, keep and release, and what blocks it now.
         */
        AccountClosePreview: {
            /**
             * Account Uid
             * @description The account's id.
             */
            account_uid: string;
            /**
             * Username
             * @description The account's username.
             */
            username?: string | null;
            /**
             * Email
             * @description The account's email.
             */
            email?: string | null;
            /**
             * Face Count
             * @description How many faces closing would delete.
             */
            face_count: number;
            /**
             * Faces
             * @description The faces closing would delete, each with its `uid` and alias (`username`).
             */
            faces: unknown[];
            /**
             * Blockers
             * @description What stops the close now, such as a subscription that would renew. Empty when nothing does.
             */
            blockers: unknown[];
            /**
             * Would Free
             * @description What closing would release for reuse: the `username` and `email`.
             */
            would_free: {
                [key: string]: unknown;
            };
            /**
             * Retained
             * @description What closing keeps, because billing and tax records must outlive the account: usage_records (what was used and charged), payments (credit bought), credit_balance (the balance at close) and subscription_history.
             */
            retained: unknown[];
        };
        /**
         * AccountCloseResult
         * @description The closed account: what was deleted, released and kept.
         */
        AccountCloseResult: {
            /**
             * Closed
             * @description True: the account is closed.
             */
            closed: boolean;
            /**
             * Subscription Cancelled
             * @description The subscription cancelled as part of the close, or null when there was none.
             */
            subscription_cancelled?: {
                [key: string]: unknown;
            } | null;
            /**
             * Account Uid
             * @description The closed account's id.
             */
            account_uid: string;
            /**
             * Was Username
             * @description The username it had, now free for reuse.
             */
            was_username?: string | null;
            /**
             * Was Email
             * @description The email it had, now free for reuse.
             */
            was_email?: string | null;
            /**
             * Faces Deleted
             * @description The faces deleted.
             */
            faces_deleted: unknown[];
            /**
             * Released
             * @description What the close released for reuse.
             */
            released: {
                [key: string]: unknown;
            };
            /**
             * Retained
             * @description What closing keeps, because billing and tax records must outlive the account: usage_records (what was used and charged), payments (credit bought), credit_balance (the balance at close) and subscription_history.
             */
            retained: unknown[];
            /**
             * Archived At
             * @description When the account was closed.
             */
            archived_at: string;
            /**
             * States Deleted
             * @description How much of the account's states was deleted, or null when that is left to their expiry.
             */
            states_deleted?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * AccountStateResponse
         * @description The account's state, in one call.
         */
        AccountStateResponse: {
            /**
             * User Id
             * @description The account's id.
             */
            user_id: string;
            /**
             * Plan
             * @description The plan: `free`, `connect` or `pro`.
             */
            plan: string;
            /**
             * Subscription Status
             * @description The subscription's status, e.g. `active` or `past_due`.
             */
            subscription_status: string;
            /**
             * Has Payment Method
             * @description Whether a card is saved. Null to a connected app.
             */
            has_payment_method: boolean | null;
            /**
             * Has First Face
             * @description Whether the account has created a face besides its own `me` face.
             */
            has_first_face: boolean;
            /**
             * Onboarding Complete
             * @description True once a card is saved and the first face exists.
             */
            onboarding_complete: boolean;
            /**
             * Balance Usd
             * @description The credit balance, in USD. Null to a connected app.
             */
            balance_usd: number | null;
            /**
             * Frozen
             * @description True when the account is frozen: paid requests are refused.
             */
            frozen: boolean;
        };
        /**
         * AddGroupMembersRequest
         * @description One face (`face_id`) or several (`face_ids`): a face id or `owner:alias`.
         */
        AddGroupMembersRequest: {
            /**
             * Face Id
             * @description One face to add: its id or `<owner>:<alias>`.
             */
            face_id?: string | null;
            /**
             * Face Ids
             * @description Several faces to add, each an id or `<owner>:<alias>`.
             */
            face_ids?: string[] | null;
        };
        /**
         * AddIdentityRequest
         * @description A name, email, phone number or handle that means a face.
         */
        AddIdentityRequest: {
            /**
             * Kind
             * @description `name`, `email`, `phone` (international form, `+` and the country code) or `handle`.
             */
            kind: string;
            /**
             * Value
             * @description The name, email, phone number or handle.
             */
            value: string;
        };
        /**
         * AddLocationRequest
         * @description Where a thing lives.
         */
        AddLocationRequest: {
            /**
             * Uri
             * @description An http(s) URL, a file: uri or a path, 1 to 2048 characters. A shared location is an http(s) URL.
             */
            uri: string;
            /**
             * Label
             * @description What it is, at most 128 characters (`google doc`, `my laptop`).
             */
            label?: string | null;
            /**
             * Shared
             * @description true: everyone who can read the state sees it. false (the default): only you do.
             * @default false
             */
            shared?: boolean;
        };
        /**
         * AddVersionRequest
         * @description A new version of a thing, by its content hash.
         */
        AddVersionRequest: {
            /**
             * Hash
             * @description The version's content hash: 7 to 128 letters, digits or `:. _ + / = -` (a git commit, a file's sha256, an export's id).
             */
            hash: string;
            /**
             * Note
             * @description What changed, at most 256 characters.
             */
            note?: string | null;
        };
        /**
         * BalanceResponse
         * @description The credit balance.
         */
        BalanceResponse: {
            /**
             * Account Id
             * @description The account's id.
             */
            account_id: string;
            /**
             * Balance Usd
             * @description The credit balance, in USD.
             */
            balance_usd: number;
            /**
             * Frozen
             * @description True when the account is frozen: paid requests are refused.
             */
            frozen: boolean;
            /**
             * Has Payment Method
             * @description Whether a card is saved.
             */
            has_payment_method: boolean;
            /**
             * Is Active
             * @description Whether the credit account is active.
             */
            is_active: boolean;
        };
        /**
         * BuildJobResponse
         * @description A style build, just started.
         */
        BuildJobResponse: {
            /**
             * Job Id
             * @description The build's id: poll `GET /v1/style/builds/{job_id}`.
             */
            job_id: string;
            /**
             * Status
             * @description The build's status: `queued` at first.
             */
            status: string;
        };
        /**
         * BuildListResponse
         * @description A face's style builds, newest first.
         */
        BuildListResponse: {
            /**
             * Self Face
             * @description The face, by alias.
             */
            self_face: string;
            /**
             * Jobs
             * @description The builds, newest first, each with its `job_id`, `status`, `kind` and `created_at`.
             */
            jobs: {
                [key: string]: unknown;
            }[];
        };
        /**
         * BuildRequest
         * @description What to build a face's style from.
         */
        BuildRequest: {
            /**
             * Self Face
             * @description The face to build a style for, by alias: one of yours.
             */
            self_face: string;
            /**
             * Model
             * @description The model to build with. On a paid plan with a linked ChatGPT account a build runs on that account at no charge; otherwise it runs on the default model and is charged to credits.
             * @default gpt-6-luna
             */
            model?: string;
            /**
             * Oauth Only
             * @description Build only on the linked ChatGPT account, and never charge credits.
             * @default false
             */
            oauth_only?: boolean;
            /**
             * Sources
             * @description The threads and documents to build from, each with its medium. Each medium is built on its own.
             */
            sources: components["schemas"]["SourceRef"][];
            /**
             * Compile
             * @description First compile any named source that has not been compiled (charged as a compile). Defaults to true; false builds from the sources as they stand.
             * @default true
             */
            compile?: boolean;
        };
        /**
         * BuildStatusResponse
         * @description A style build's status and, when done, its result.
         */
        BuildStatusResponse: {
            /**
             * Job Id
             * @description The build's id.
             */
            job_id: string;
            /**
             * Status
             * @description `queued`, `intake`, `analyzing`, `applying`, `done` or `failed`.
             */
            status: string;
            /**
             * Media
             * @description Every medium the build covers.
             * @default []
             */
            media?: string[];
            /**
             * Medium
             * @description The medium, when the build covers exactly one; null otherwise.
             */
            medium?: string | null;
            /**
             * Progress
             * @description How far the build has got.
             */
            progress?: {
                [key: string]: unknown;
            } | null;
            /**
             * Report
             * @description When done: what the build read and made.
             */
            report?: {
                [key: string]: unknown;
            } | null;
            /**
             * Face Id
             * @description The face the build is for.
             */
            face_id?: string | null;
            /**
             * Version Id
             * @description When done: the style version it made.
             */
            version_id?: string | null;
            /**
             * Error
             * @description When failed: what went wrong.
             */
            error?: string | null;
            /**
             * Error Code
             * @description When failed: why, as a code.
             */
            error_code?: string | null;
        };
        /**
         * CancelSubscriptionResponse
         * @description The cancelled subscription.
         */
        CancelSubscriptionResponse: {
            /**
             * Canceled At Period End
             * @description True: the subscription ends at `current_period_end`.
             */
            canceled_at_period_end: boolean;
            /**
             * Current Period End
             * @description When the paid plan ends.
             */
            current_period_end: string | null;
        };
        /**
         * CardSetupRequest
         * @description How to save the new card.
         */
        CardSetupRequest: {
            /**
             * Make Default
             * @description Make the new card the default, the one renewals and top-ups charge. Defaults to true; the first card is always the default.
             * @default true
             */
            make_default?: boolean;
        };
        /**
         * ChangePasswordRequest
         * @description The current password and the new one.
         */
        ChangePasswordRequest: {
            /**
             * Current Password
             * @description The account's current password.
             */
            current_password: string;
            /**
             * New Password
             * @description The new password, up to 64 characters.
             */
            new_password: string;
        };
        /**
         * CheckoutResponse
         * @description The payment page.
         */
        CheckoutResponse: {
            /**
             * Checkout Url
             * @description The payment page to send the user to.
             */
            checkout_url: string;
        };
        /**
         * CompileDocumentEditRequest
         * @description The fields to change: a field left out is unchanged.
         */
        CompileDocumentEditRequest: {
            /**
             * Label
             * @description A new label.
             */
            label?: string | null;
            /**
             * Content
             * @description New text. Makes a new revision.
             */
            content?: string | null;
            /**
             * Perspective
             * @description `first-person` or `third-person`.
             */
            perspective?: string | null;
            /**
             * Medium
             * @description What the document is: one of `GET /v1/media`.
             */
            medium?: string | null;
        };
        /**
         * CompileDocumentPrepareResponse
         * @description A document compile, queued: poll the document for `status` and `progress`.
         */
        CompileDocumentPrepareResponse: {
            /**
             * Document Id
             * @description The document's id.
             */
            document_id: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Label
             * @description The document's label.
             */
            label: string;
            /**
             * Status
             * @description `queued`: the compile is waiting to start.
             * @default queued
             */
            status?: string;
            /**
             * Progress
             * @description 0: nothing has run yet.
             * @default 0
             */
            progress?: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC. Null when it starts at once.
             */
            starts_at?: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible. The rush rate applies only if it starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate.
             * @default false
             */
            rush?: boolean;
            /**
             * Queued Reason
             * @description Why a compile that would start now is waiting, e.g. "this face already has 3 compiles running": a face runs at most 3 compiles at once, rushed or not, and the rest wait their turn. Null when nothing holds it.
             */
            queued_reason?: string | null;
        };
        /**
         * CompileDocumentResponse
         * @description A compile document, with its text and compile status.
         */
        CompileDocumentResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Document Id
             * @description The document's id.
             */
            document_id: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Label
             * @description The source's label.
             */
            label: string;
            /**
             * Source
             * @description How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.
             */
            source: string;
            /**
             * Version
             * @description The document's current revision. Changes when its text changes.
             */
            version: number;
            /**
             * Content
             * @description The document's text.
             */
            content: string;
            /**
             * Token Count
             * @description How many tokens the source holds. A preview: nothing is charged until it compiles.
             */
            token_count: number;
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Synced
             * @description True when the current revision has been compiled.
             */
            synced: boolean;
            /**
             * Synced Version
             * @description Which revision the compile ran on. Null means this source has never been compiled. Lower than `version` means the text has been edited since.
             */
            synced_version?: number | null;
            /**
             * Synced At
             * @description When this document was last compiled. Null means never, or compiled before the instant was recorded.
             */
            synced_at?: string | null;
            /**
             * Read Only
             * @description True when the source is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Perspective
             * @description `first-person` when the face wrote it, `third-person` when it is about the face.
             * @default first-person
             */
            perspective?: string;
            /**
             * Created At
             * Format: date-time
             * @description When it was created.
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             * @description When it was last changed.
             */
            updated_at: string;
            /**
             * Medium
             * @description What the document is, as declared, or null when nothing was.
             */
            medium?: string | null;
            /**
             * Warnings
             * @description Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Error Code
             * @description Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.
             */
            error_code?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Word Count
             * @description Documents: the text's length in words, counted as the minimum-length rule counts it.
             */
            word_count?: number | null;
            /**
             * Compile Min Words
             * @description Documents: the fewest words a document needs to compile, or null when there is no minimum.
             */
            compile_min_words?: number | null;
            /**
             * Style
             * @description When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.
             */
            style?: {
                [key: string]: unknown;
            } | null;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * CompileDocumentSubmitRequest
         * @description A document to add to a face.
         */
        CompileDocumentSubmitRequest: {
            /**
             * Alias
             * @description The face the document is for, by alias.
             */
            alias: string;
            /**
             * Label
             * @description A label; defaults to one with the time it was added.
             */
            label?: string | null;
            /**
             * Content
             * @description The document's text.
             */
            content: string;
            /**
             * Perspective
             * @description `first-person` (the default) when the face wrote it, `third-person` when it is about the face.
             * @default first-person
             * @enum {string}
             */
            perspective?: "first-person" | "third-person";
            /**
             * Medium
             * @description What the document is (email, essay, conversation and so on): one of `GET /v1/media`. Never guessed from the text.
             */
            medium?: string | null;
        };
        /**
         * CompileMakeRequest
         * @description Optional body for `POST.../make`.
         */
        CompileMakeRequest: {
            /**
             * Rush
             * @description Start as soon as possible rather than at the scheduled start. The rush rate applies only if the compile starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate. A face runs at most 3 compiles at once, rushed or not, so a rush can wait its turn (`queued_reason` says so). Also accepted on a compile already queued for its scheduled start; once a compile has started it is too late, and the answer is 409 `compile_already_started`. Has an effect only where compiles are scheduled; otherwise every compile already starts at once, at the standard rate, and the response says `rush: false`.
             * @default false
             */
            rush?: boolean;
        };
        /**
         * CompileMessageObject
         * @description One message of a thread.
         */
        CompileMessageObject: {
            /**
             * Role
             * @description `user` for the person's words, `assistant` for the other side.
             */
            role: string;
            /**
             * Content
             * @description The message text.
             */
            content: string;
            /**
             * Name
             * @description Speaker label. Null when the message has no speaker attribution.
             */
            name?: string | null;
            /**
             * Timestamp
             * @description When this message was last written: created, or edited in place. Compare it against the thread's `synced_at` to tell whether this particular message has been compiled. Null means the instant is not recorded, which is not the same as edited.
             */
            timestamp?: string | null;
        };
        /**
         * CompileStatusResponse
         * @description A source's compile status, without its text or messages, for polling.
         */
        CompileStatusResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Id
             * @description The thread's or document's id.
             */
            id: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Label
             * @description The source's label.
             */
            label?: string | null;
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Error Code
             * @description Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.
             */
            error_code?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Synced
             * @description True when the compile is current with the source as it stands now. False covers never compiled AND compiled-then-edited; the pair below tells them apart.
             * @default false
             */
            synced?: boolean;
            /**
             * Version
             * @description The source's current revision.
             * @default 1
             */
            version?: number;
            /**
             * Synced Version
             * @description The revision the compile read. Lower than `version` means the source has changed since. Null means never compiled for a document; for a thread, read it against `synced_at`: an instant with no revision is a compile from before the revision was recorded, which is unknown, not stale.
             */
            synced_version?: number | null;
            /**
             * Synced At
             * @description When this source was last compiled. Null means never. For a thread, a message whose `timestamp` is later than this is one the compile has not read.
             */
            synced_at?: string | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Word Count
             * @description Documents: the text's length in words, counted as the minimum-length rule counts it.
             */
            word_count?: number | null;
            /**
             * Compile Min Words
             * @description Documents: the fewest words a document needs to compile, or null when there is no minimum.
             */
            compile_min_words?: number | null;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * CompileThreadGetResponse
         * @description A compile thread, with its messages and compile status.
         */
        CompileThreadGetResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Thread Id
             * @description The thread's id.
             */
            thread_id: string;
            /**
             * Label
             * @description The source's label.
             */
            label: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Source
             * @description How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.
             */
            source: string;
            /**
             * Messages
             * @description The thread's messages, in order.
             */
            messages: components["schemas"]["CompileMessageObject"][];
            /**
             * Message Count
             * @description How many messages the thread holds.
             */
            message_count: number;
            /**
             * Messages Archived
             * @description How many messages the last compile read; 0 when never compiled.
             */
            messages_archived: number;
            /**
             * Synced
             * @description True when every message has been compiled.
             */
            synced: boolean;
            /**
             * Synced At
             * @description When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.
             */
            synced_at?: string | null;
            /**
             * Version
             * @description The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.
             * @default 1
             */
            version?: number;
            /**
             * Synced Version
             * @description The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.
             */
            synced_version?: number | null;
            /**
             * Token Count
             * @description How many tokens the messages hold. A preview: nothing is charged until it compiles.
             */
            token_count: number;
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Interviewer Billing Source
             * @description How the interviewer would be paid next: `oauth` or `credits`.
             */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @description True when the source is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             * @description When it was created.
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             * @description When it was last changed.
             */
            updated_at: string;
            /**
             * Corpus Medium
             * @description Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.
             */
            corpus_medium?: string | null;
            /**
             * Medium
             * @description The medium you set for the thread, or null for none (then `corpus_medium` applies).
             */
            medium?: string | null;
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * CompileThreadListItem
         * @description A compile thread, without its messages.
         */
        CompileThreadListItem: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Thread Id
             * @description The thread's id.
             */
            thread_id: string;
            /**
             * Label
             * @description The source's label.
             */
            label: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Source
             * @description How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.
             */
            source: string;
            /**
             * Message Count
             * @description How many messages the thread holds.
             */
            message_count: number;
            /**
             * Messages Archived
             * @description How many messages the last compile read; 0 when never compiled.
             */
            messages_archived: number;
            /**
             * Synced
             * @description True when every message has been compiled.
             */
            synced: boolean;
            /**
             * Synced At
             * @description When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.
             */
            synced_at?: string | null;
            /**
             * Version
             * @description The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.
             * @default 1
             */
            version?: number;
            /**
             * Synced Version
             * @description The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.
             */
            synced_version?: number | null;
            /**
             * Token Count
             * @description How many tokens the messages hold, from both sides.
             */
            token_count: number;
            /**
             * User Token Count
             * @description How many tokens the person's own messages hold: what a compile counts.
             */
            user_token_count: number;
            /**
             * Authored Message Count
             * @description How many messages a style build would read from this thread: the person's own. Zero means a build over it will fail.
             * @default 0
             */
            authored_message_count?: number;
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Read Only
             * @description True when the source is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             * @description When it was created.
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             * @description When it was last changed.
             */
            updated_at: string;
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Style
             * @description When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.
             */
            style?: {
                [key: string]: unknown;
            } | null;
            /**
             * Corpus Medium
             * @description Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.
             */
            corpus_medium?: string | null;
            /**
             * Medium
             * @description The medium you set for the thread, or null for none (then `corpus_medium` applies).
             */
            medium?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * CompileThreadMakeResponse
         * @description A thread compile, queued: poll the thread for `status` and `progress`.
         */
        CompileThreadMakeResponse: {
            /**
             * Thread Id
             * @description The thread's id.
             */
            thread_id: string;
            /**
             * Status
             * @description `queued`: the compile is waiting to start.
             * @default queued
             */
            status?: string;
            /**
             * Progress
             * @description 0: nothing has run yet.
             * @default 0
             */
            progress?: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC. Null when it starts at once.
             */
            starts_at?: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible. The rush rate applies only if it starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate.
             * @default false
             */
            rush?: boolean;
            /**
             * Queued Reason
             * @description Why a compile that would start now is waiting, e.g. "this face already has 3 compiles running": a face runs at most 3 compiles at once, rushed or not, and the rest wait their turn. Null when nothing holds it.
             */
            queued_reason?: string | null;
        };
        /**
         * CompileThreadResponse
         * @description An interview thread and the interviewer's latest message.
         */
        CompileThreadResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Thread Id
             * @description The thread's id.
             */
            thread_id: string;
            /**
             * Label
             * @description The thread's label.
             */
            label: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /** @description The interviewer's latest message. */
            message: components["schemas"]["CompileMessageObject"];
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Tokens Charged
             * @description Compile tokens charged for this message.
             * @default 0
             */
            tokens_charged?: number;
            /**
             * Interviewer Billing Source
             * @description How the interviewer was paid: `oauth` or `credits`.
             */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @description True when the thread is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * CompileThreadSendRequest
         * @description The person's answer.
         */
        CompileThreadSendRequest: {
            /**
             * Message
             * @description The person's answer.
             */
            message: string;
            /**
             * Interviewer Billing Source
             * @description How the interviewer is paid: `oauth` (a linked ChatGPT account), `credits`, or null to choose automatically.
             */
            interviewer_billing_source?: string | null;
        };
        /**
         * CompileThreadStartRequest
         * @description The face to interview, and a label for the thread.
         */
        CompileThreadStartRequest: {
            /**
             * Label
             * @description A label for the thread.
             */
            label: string;
            /**
             * Alias
             * @description The face to interview, by alias.
             */
            alias: string;
            /**
             * Interviewer Billing Source
             * @description How the interviewer is paid: `oauth` (a linked ChatGPT account), `credits`, or null to choose automatically.
             */
            interviewer_billing_source?: string | null;
        };
        /**
         * ConnectedProvider
         * @description A model provider account linked to yours.
         */
        ConnectedProvider: {
            /**
             * Provider
             * @description The provider, e.g. `openai`.
             */
            provider: string;
            /**
             * Scope
             * @description What the link allows.
             */
            scope: string | null;
            /**
             * Connected At
             * @description When it was linked.
             */
            connected_at: string;
            /**
             * Chatgpt Account Id
             * @description The linked ChatGPT account's id.
             */
            chatgpt_account_id?: string | null;
            /**
             * Chatgpt Plan Type
             * @description The linked ChatGPT account's plan.
             */
            chatgpt_plan_type?: string | null;
            /**
             * Account Email
             * @description The linked account's email.
             */
            account_email?: string | null;
        };
        /**
         * CorpusDeleteResponse
         * @description What was deleted from the face's uploaded corpus.
         */
        CorpusDeleteResponse: {
            /**
             * Deleted
             * @description True: the corpus was deleted.
             */
            deleted: boolean;
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Medium
             * @description The medium deleted, or null when every medium was.
             */
            medium?: string | null;
            /**
             * Threads Deleted
             * @description How many corpus threads were deleted.
             */
            threads_deleted: number;
            /**
             * Messages Deleted
             * @description How many messages they held.
             */
            messages_deleted: number;
        };
        /**
         * CreateAPIKeyRequest
         * @description A new API key's name, expiry, spend cap and allowlists.
         */
        CreateAPIKeyRequest: {
            /**
             * Name
             * @description Label for the key. At most 255 characters.
             */
            name?: string | null;
            /**
             * Expires In Days
             * @description Days until the key expires. Omit or 0 for a key that never expires.
             */
            expires_in_days?: number | null;
            /**
             * Budget Usd
             * @description Lifetime spend cap in USD. Omit for no cap.
             */
            budget_usd?: number | null;
            /**
             * Allowed Face Ids
             * @description The faces this key may use, by alias. Omit or null for all of yours.
             */
            allowed_face_ids?: string[] | null;
            /**
             * Allowed Llm Models
             * @description The models this key may call, by id. Omit or null for all.
             */
            allowed_llm_models?: string[] | null;
        };
        /**
         * CreateAPIKeyResponse
         * @description The new API key, shown in full only here.
         */
        CreateAPIKeyResponse: {
            /**
             * Key
             * @description The full API key. Shown only in this response: store it now.
             */
            key: string;
            /**
             * Id
             * @description The key's id.
             */
            id: string;
            /**
             * Name
             * @description The key's label, or null.
             */
            name: string | null;
            /**
             * Created At
             * Format: date-time
             * @description When the key was created.
             */
            created_at: string;
            /**
             * Expires At
             * @description When the key expires, or null if it never does.
             */
            expires_at: string | null;
            /**
             * Key Prefix
             * @description The start of the key, to recognise it by.
             */
            key_prefix: string;
            /**
             * Budget Usd
             * @description The key's lifetime spend cap in USD, or null for none.
             */
            budget_usd: number | null;
            /**
             * Spent Usd
             * @description What the key has spent, in USD.
             */
            spent_usd: number;
            /**
             * Allowed Face Ids
             * @description The faces this key may use, by alias; null for all of yours.
             */
            allowed_face_ids: string[] | null;
            /**
             * Allowed Llm Models
             * @description The models this key may call; null for all.
             */
            allowed_llm_models: string[] | null;
        };
        /**
         * CreateFaceRequest
         * @description A new face.
         */
        CreateFaceRequest: {
            /**
             * Name
             * @description The face's display name.
             */
            name: string;
            /**
             * Alias
             * @description A unique alias among your faces: lowercase letters, numbers and dashes, up to 32 characters.
             */
            alias: string;
            /**
             * Specialty
             * @description What the face is known for, in a few words (up to 80 characters).
             */
            specialty?: string | null;
            /**
             * Description
             * @description A plain-text description, up to 1,500 characters.
             */
            description?: string | null;
            /**
             * Basic Facts
             * @description Basic facts about the person, by the keys `GET /v1/faces/attributes` lists.
             * @default {}
             */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /**
             * Formula
             * @description Makes a composite face: a formula over your other faces, e.g. `a | b` (operators `|` `&` `-` `^`).
             */
            formula?: string | null;
            /**
             * Profile Addendum
             * @description Text added after the face's profile when it answers, up to 100,000 characters.
             */
            profile_addendum?: string | null;
        };
        /**
         * CreateGroupRequest
         * @description A new group.
         */
        CreateGroupRequest: {
            /**
             * Name
             * @description The group's name.
             */
            name: string;
            /**
             * Description
             * @description A plain-text description, up to 1,500 characters.
             */
            description?: string | null;
            /**
             * Protocol
             * @description Free text, often a diagram, for how the group's faces work together; up to 1,000 words.
             */
            protocol?: string | null;
        };
        /**
         * DecisionUsage
         * @description The tokens a decision request counted.
         */
        DecisionUsage: {
            /**
             * Input Tokens
             * @description Input tokens counted.
             */
            input_tokens: number;
            /**
             * Output Tokens
             * @description Output tokens counted.
             */
            output_tokens: number;
            /**
             * Input Tokens Details
             * @description For decision models that cache prompts: `cached_tokens` and `cache_write_tokens`, both included in `input_tokens`.
             */
            input_tokens_details?: {
                [key: string]: unknown;
            } | null;
            /**
             * Output Tokens Details
             * @description A breakdown of the output tokens, where the model reports one.
             */
            output_tokens_details?: {
                [key: string]: unknown;
            } | null;
            /**
             * Total Tokens
             * @description Input and output tokens together, where reported.
             */
            total_tokens?: number | null;
        };
        /**
         * DetailedError
         * @description What went wrong.
         */
        DetailedError: {
            /**
             * Code
             * @description A stable code for the error.
             */
            code: string;
            /**
             * Message
             * @description What went wrong.
             */
            message: string;
            /**
             * Details
             * @description More about it, where there is more.
             */
            details?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * DeviceCancelRequest
         * @description The sign-in to abandon.
         */
        DeviceCancelRequest: {
            /**
             * Device Auth Id
             * @description The id from `device/start`.
             */
            device_auth_id: string;
        };
        /**
         * DevicePollRequest
         * @description The sign-in to check.
         */
        DevicePollRequest: {
            /**
             * Device Auth Id
             * @description The id from `device/start`.
             */
            device_auth_id: string;
        };
        /**
         * DevicePollResponse
         * @description Whether the user has finished signing in.
         */
        DevicePollResponse: {
            /**
             * Status
             * @description `pending`, `completed` or `expired`.
             */
            status: string;
            /**
             * Retry After
             * @description Present when polling too fast: wait this many seconds before polling again.
             */
            retry_after?: number | null;
            /**
             * Chatgpt Account Id
             * @description When completed: the linked ChatGPT account's id.
             */
            chatgpt_account_id?: string | null;
            /**
             * Chatgpt Plan Type
             * @description When completed: the linked ChatGPT account's plan.
             */
            chatgpt_plan_type?: string | null;
            /**
             * Account Email
             * @description When completed: the linked account's email.
             */
            account_email?: string | null;
        };
        /**
         * DeviceStartResponse
         * @description A sign-in for the user to finish.
         */
        DeviceStartResponse: {
            /**
             * Device Auth Id
             * @description This sign-in's id: send it to `device/poll` and `device/cancel`.
             */
            device_auth_id: string;
            /**
             * User Code
             * @description The code for the user to enter.
             */
            user_code: string;
            /**
             * Verification Uri
             * @description Where the user enters it.
             */
            verification_uri: string;
            /**
             * Interval
             * @description How often to poll, in seconds.
             */
            interval: number;
            /**
             * Expires At
             * @description When the code stops working.
             */
            expires_at: string;
        };
        /**
         * FaceAvatarListResponse
         * @description A face's avatar versions.
         */
        FaceAvatarListResponse: {
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Owned By
             * @description The face's owner.
             */
            owned_by?: string | null;
            /**
             * Current Version
             * @description The current version's number, or null when there is none.
             */
            current_version?: number | null;
            /**
             * Versions
             * @description The versions, newest first.
             */
            versions: components["schemas"]["FaceAvatarVersion"][];
        };
        /**
         * FaceAvatarSaveResponse
         * @description The avatar version just drawn, and where to fetch it.
         */
        FaceAvatarSaveResponse: {
            /**
             * Version
             * @description The version's number.
             */
            version: number;
            /**
             * Stale
             * @description True when the face has changed since this version was drawn.
             * @default false
             */
            stale?: boolean;
            /**
             * Etag
             * @description The picture's ETag, for `If-None-Match`.
             */
            etag: string;
            /**
             * Rows
             * @description The dot grid's rows.
             */
            rows: number;
            /**
             * Cols
             * @description The dot grid's columns.
             */
            cols: number;
            /**
             * Bytes
             * @description The stored size, in bytes.
             */
            bytes: number;
            /**
             * Seed
             * @description The seed it was drawn with: pass it again to redraw the same picture.
             */
            seed?: number | null;
            /**
             * Created At
             * @description When it was drawn.
             */
            created_at?: string | null;
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Url
             * @description This version's address. It never changes, so it can be cached forever.
             */
            url: string;
            /**
             * Current Url
             * @description The address of the face's current avatar, whichever that becomes.
             */
            current_url: string;
            /**
             * Amount Charged Usd
             * @description What drawing it cost, in USD.
             */
            amount_charged_usd: number;
        };
        /**
         * FaceAvatarUploadResponse
         * @description The uploaded picture, as stored.
         */
        FaceAvatarUploadResponse: {
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Source
             * @description Always `uploaded`.
             * @default uploaded
             */
            source?: string;
            /**
             * Cols
             * @description The dot grid's columns.
             */
            cols: number;
            /**
             * Rows
             * @description The dot grid's rows.
             */
            rows: number;
            /**
             * Source Width
             * @description The width of the picture sent, before cropping.
             */
            source_width?: number | null;
            /**
             * Source Height
             * @description The height of the picture sent, before cropping.
             */
            source_height?: number | null;
            /**
             * Replaced
             * @description Whether it replaced a picture uploaded before.
             */
            replaced: boolean;
            /**
             * Url
             * @description Where to fetch it: the avatar with `prefer=uploaded`.
             */
            url: string;
        };
        /**
         * FaceAvatarVersion
         * @description One stored avatar version: its details, not the picture.
         */
        FaceAvatarVersion: {
            /**
             * Version
             * @description The version's number.
             */
            version: number;
            /**
             * Stale
             * @description True when the face has changed since this version was drawn.
             * @default false
             */
            stale?: boolean;
            /**
             * Etag
             * @description The picture's ETag, for `If-None-Match`.
             */
            etag: string;
            /**
             * Rows
             * @description The dot grid's rows.
             */
            rows: number;
            /**
             * Cols
             * @description The dot grid's columns.
             */
            cols: number;
            /**
             * Bytes
             * @description The stored size, in bytes.
             */
            bytes: number;
            /**
             * Seed
             * @description The seed it was drawn with: pass it again to redraw the same picture.
             */
            seed?: number | null;
            /**
             * Created At
             * @description When it was drawn.
             */
            created_at?: string | null;
        };
        /**
         * FaceGroupItem
         * @description A group a face belongs to.
         */
        FaceGroupItem: {
            /**
             * Id
             * @description The group's id.
             */
            id: string;
            /**
             * Name
             * @description The group's name.
             */
            name: string;
        };
        /**
         * FaceGroupsResponse
         * @description The groups the face belongs to now.
         */
        FaceGroupsResponse: {
            /**
             * Groups
             * @description The groups the face now belongs to.
             */
            groups: components["schemas"]["FaceGroupItem"][];
        };
        /**
         * FaceListResponse
         * @description A page of faces.
         */
        FaceListResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The faces on this page.
             */
            data: components["schemas"]["FaceObject"][];
            /**
             * Next Cursor
             * @description Pass as `cursor` for the next page; absent on the last one.
             */
            next_cursor?: string | null;
            /**
             * Has More
             * @description Whether there is another page.
             * @default false
             */
            has_more?: boolean;
        };
        /**
         * FaceObject
         * @description A face.
         */
        FaceObject: {
            /**
             * Alias
             * @description The face's alias: unique among its owner's faces.
             */
            alias: string;
            /**
             * Uid
             * @description The face's id.
             */
            uid?: string | null;
            /**
             * Object
             * @description Always `face`.
             * @default face
             */
            object?: string;
            /**
             * Created
             * @description When the face was created, in Unix seconds.
             */
            created: number;
            /**
             * Owned By
             * @description The owner's username. Another account's face is addressed as `<owned_by>:<alias>`.
             */
            owned_by: string;
            /**
             * Name
             * @description The face's display name.
             */
            name?: string | null;
            /**
             * Specialty
             * @description What the face is known for, in a few words.
             */
            specialty?: string | null;
            /**
             * Description
             * @description A plain-text description of the face, up to 1,500 characters.
             */
            description?: string | null;
            /**
             * Fit
             * @description With `for` on `GET /v1/faces`: how well the face fits the task, 0 to 1, best highest. Comparable only within one response.
             */
            fit?: number | null;
            /**
             * Basic Facts
             * @description Basic facts about the person: the keys `GET /v1/faces/attributes` lists.
             */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /**
             * Formula
             * @description For a composite face: the formula over other faces it is made of, e.g. `a | b`. Null for a face compiled from its own sources.
             */
            formula?: string | null;
            /**
             * Profile Addendum
             * @description Text added after the face's profile when it answers. Shown to the owner only.
             */
            profile_addendum?: string | null;
            /**
             * Published
             * @description True when the face is published: every account can read it and chat with it as `<owned_by>:<alias>`.
             */
            published?: boolean | null;
            /**
             * Via
             * @description With `include_shared`, on another account's face: how you reach it, `shared`, `workspace` or both. Null for your own and for published faces.
             */
            via?: string[] | null;
            /**
             * Shared With
             * @description The accounts the face is shared with, by username. Owner only; null when not requested, `[]` when shared with nobody.
             */
            shared_with?: string[] | null;
            /**
             * State
             * @description The face's state, as `{id, name}`: null when it has none, or when you cannot read it. Its owner sets it with `state` on PATCH /v1/faces/{face}.
             */
            state?: {
                [key: string]: unknown;
            } | null;
            /**
             * Read Only
             * @description True when the face is locked: every change to it or its sources is refused (409); reading and chat still work.
             */
            read_only?: boolean | null;
            /**
             * Warnings
             * @description Notes about the request, such as attributes that were dropped.
             */
            warnings?: string[] | null;
            /**
             * Fidelity
             * @description The owner's latest fidelity score for the face, out of 10. Owner only; null when never run.
             */
            fidelity?: number | null;
            /**
             * Fidelity At
             * @description When that fidelity run finished.
             */
            fidelity_at?: string | null;
            /**
             * Fidelity Competitor
             * @description The model the face was compared with in that run.
             */
            fidelity_competitor?: string | null;
            /**
             * Tags
             * @description The face's tags.
             */
            tags?: string[] | null;
            /**
             * Groups
             * @description With `include=groups`: the groups the face belongs to.
             */
            groups?: components["schemas"]["FaceGroupItem"][] | null;
            /**
             * Component Counts
             * @description With `include=profile`: how much the face holds, one count per kind of knowledge, in a fixed order. New kinds are added at the end.
             */
            component_counts?: number[] | null;
            /**
             * Compiled
             * @description With `include=profile`: true once a compile has added knowledge to the face.
             */
            compiled?: boolean | null;
            /**
             * Avatar Status
             * @description With `include=avatar`: `none`, `current`, or `stale` when the face has changed since its avatar was drawn.
             */
            avatar_status?: string | null;
            /**
             * Avatar Version
             * @description With `include=avatar`: the current avatar's version, for a URL that never changes (`.../avatar?v=<version>`).
             */
            avatar_version?: number | null;
            /**
             * Avatar Uploaded
             * @description With `include=avatar`: whether the owner uploaded a picture for the face.
             */
            avatar_uploaded?: boolean | null;
            /**
             * Owner Followed
             * @description With `include=owner_follow`: whether you follow the face's owner. Null on your own faces.
             */
            owner_followed?: boolean | null;
            /**
             * Owner Avatar
             * @description With `include=owner_avatar`: whether the owner's own `me` face has a picture.
             */
            owner_avatar?: boolean | null;
            /**
             * Usage
             * @description With `include=usage`: `{users_30d, tokens_30d}`, other accounts' use of the face over 30 days.
             */
            usage?: {
                [key: string]: number;
            } | null;
            /**
             * Updated At
             * @description When the face last changed in any way a card shows: renamed, published, locked, compiled, or given a new avatar. Pass it as `since` to fetch only what changed.
             */
            updated_at?: string | null;
            /**
             * Compile Tokens Synced
             * @description With `include=profile`: source tokens compiled into the face.
             */
            compile_tokens_synced?: number | null;
            /**
             * Last Synced At
             * @description With `include=profile`: when the face last finished a compile.
             */
            last_synced_at?: string | null;
            /**
             * Styles
             * @description The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.
             */
            readonly styles: string[];
        };
        /**
         * FidelityChoiceRequest
         * @description The answer picked for a turn, and an optional correction.
         */
        FidelityChoiceRequest: {
            /**
             * Pick
             * @description The answer that sounds more like the person: `a` or `b`.
             * @enum {string}
             */
            pick: "a" | "b";
            /**
             * Correction
             * @description What the person would actually have said, if the answer you picked is not quite right. Leave it out to accept the answer.
             */
            correction?: string | null;
        };
        /**
         * FidelityStartRequest
         * @description Which models the face and its competitor answer on.
         */
        FidelityStartRequest: {
            /**
             * Competitor
             * @description The chat model the face is compared with. Defaults to the cheapest chat model a ChatGPT plan can run.
             */
            competitor?: string | null;
            /**
             * Model
             * @description The model the face answers on. Defaults to the competitor's model, so both sides answer on the same one.
             */
            model?: string | null;
        };
        /**
         * FidelityTurnRequest
         * @description This turn's message.
         */
        FidelityTurnRequest: {
            /**
             * Message
             * @description Your message for this turn.
             */
            message: string;
        };
        /**
         * FollowCounts
         * @description How many accounts follow this one, and how many it follows.
         */
        FollowCounts: {
            /**
             * Following
             * @description How many accounts it follows.
             * @default 0
             */
            following?: number;
            /**
             * Followers
             * @description How many accounts follow it. Null when it could not be counted, which is not zero.
             */
            followers?: number | null;
        };
        /**
         * FollowResponse
         * @description Where the relationship stands after following or unfollowing.
         */
        FollowResponse: {
            /**
             * Object
             * @description Always `follow`.
             * @default follow
             */
            object?: string;
            /**
             * Username
             * @description The account acted on.
             */
            username: string;
            /**
             * Is Following
             * @description Whether you follow it now.
             */
            is_following: boolean;
            /**
             * @description Its follow counts now.
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
        };
        /**
         * ForgotPasswordRequest
         * @description The account to send a reset email for.
         */
        ForgotPasswordRequest: {
            /**
             * Email
             * @description The account's email.
             */
            email: string;
        };
        /**
         * GrantRequest
         * @description What you allow on a source.
         */
        GrantRequest: {
            /**
             * Uri Prefix
             * @description The sources it covers: every URI that starts with this. A folder's ends in `/` (`file://ada-mbp/Users/ada/deck/`); the longest matching prefix decides a URI's access.
             */
            uri_prefix: string;
            /**
             * Access
             * @description `read` or `read_write`.
             */
            access: string;
            /**
             * Credential Ref
             * @description A name for a sign-in kept on the server, or null. Never the token itself.
             */
            credential_ref?: string | null;
        };
        /**
         * Group
         * @description A group of faces.
         */
        Group: {
            /**
             * Id
             * @description The group's id.
             */
            id: string;
            /**
             * Name
             * @description The group's name.
             */
            name: string;
            /**
             * Tags
             * @description The group's tags, lowercase.
             */
            tags?: string[] | null;
            /**
             * Description
             * @description A plain-text description, up to 1,500 characters.
             */
            description?: string | null;
            /**
             * Protocol
             * @description Free text, often a diagram, for how the group's faces work together; up to 1,000 words.
             */
            protocol?: string | null;
            /**
             * Member Count
             * @description How many faces are in the group.
             */
            member_count?: number | null;
            /**
             * Kind
             * @description `personal` for your own group, made with your account, or `group` for one you created.
             */
            kind?: string | null;
            /**
             * Created At
             * @description When the group was created.
             */
            created_at?: string | null;
            /**
             * Updated At
             * @description When the group was last changed.
             */
            updated_at?: string | null;
        };
        /**
         * GroupListResponse
         * @description Groups.
         */
        GroupListResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The groups.
             */
            data: components["schemas"]["Group"][];
        };
        /**
         * GroupMember
         * @description A face in a group.
         */
        GroupMember: {
            /**
             * Face Id
             * @description The face's id.
             */
            face_id: string;
            /**
             * Alias
             * @description The face's alias, or null when it has been deleted.
             */
            alias?: string | null;
            /**
             * Reachable
             * @description Whether you can still read this face. A face that was deleted, unpublished or unshared stays in the group, marked false.
             * @default true
             */
            reachable?: boolean;
            /**
             * Unreachable Reason
             * @description Why not, when `reachable` is false: `deleted` or `unpublished_or_unshared`.
             */
            unreachable_reason?: string | null;
        };
        /**
         * GroupMembersResponse
         * @description A group's faces.
         */
        GroupMembersResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The group's faces.
             */
            data: components["schemas"]["GroupMember"][];
        };
        /**
         * HTTPValidationError
         * @description The request did not validate.
         */
        HTTPValidationError: {
            /** @description What was wrong: each problem as `<where>: <what>`, joined by `; `. */
            detail?: string;
        };
        /**
         * InvoiceItem
         * @description An invoice or receipt.
         */
        InvoiceItem: {
            /**
             * Id
             * @description The invoice's id.
             */
            id: string;
            /**
             * Date
             * @description The date, in UTC.
             */
            date: string;
            /**
             * Amount Usd
             * @description The amount, in USD.
             */
            amount_usd: number;
            /**
             * Status
             * @description `paid`, `open`, `void`, `uncollectible` or `draft`.
             */
            status: string;
            /**
             * Type
             * @description `topup` or `subscription`.
             */
            type: string;
            /**
             * Receipt Url
             * @description A link to the receipt or the invoice's PDF.
             */
            receipt_url: string | null;
            /**
             * Description
             * @description What it was for.
             */
            description: string | null;
        };
        /**
         * LLMCostRow
         * @description A model's price as charged, and your use of it.
         */
        LLMCostRow: {
            /**
             * Llm Model
             * @description The model's id.
             */
            llm_model: string;
            /**
             * Lab
             * @description The lab that made the model.
             */
            lab?: string | null;
            /**
             * Input Cost Per Million
             * @description The price per million input tokens, in USD, as charged.
             */
            input_cost_per_million: number;
            /**
             * Output Cost Per Million
             * @description The price per million output tokens, in USD, as charged.
             */
            output_cost_per_million: number;
            /**
             * Billing Unit
             * @description Null for a model priced per token; `per_hour` for one priced by time.
             */
            billing_unit?: string | null;
            /**
             * Unit Cost Usd
             * @description For a model not priced per token: its price per unit, as charged.
             */
            unit_cost_usd?: number | null;
            /**
             * Billing Applies To
             * @description Which tokens the price applies to: `input`, `output` or `both`; null for both.
             */
            billing_applies_to?: string | null;
            /**
             * User Input Tokens
             * @description Your input tokens on this model, all time.
             */
            user_input_tokens: number;
            /**
             * User Output Tokens
             * @description Your output tokens on this model, all time.
             */
            user_output_tokens: number;
            /**
             * User Total Cost Usd
             * @description What you have spent on this model, in USD, all time.
             */
            user_total_cost_usd: number;
            /**
             * User Request Count
             * @description How many requests you have made to this model, all time.
             */
            user_request_count: number;
        };
        /**
         * LockFaceRequest
         * @description Lock or unlock.
         */
        LockFaceRequest: {
            /**
             * Read Only
             * @description True to lock the face, false to unlock it.
             */
            read_only: boolean;
        };
        /**
         * LockFaceResponse
         * @description Whether the face is locked now.
         */
        LockFaceResponse: {
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Read Only
             * @description Whether it is locked now.
             */
            read_only: boolean;
            /**
             * Affected
             * @description Every face whose lock was set by this call.
             * @default []
             */
            affected?: string[];
        };
        /**
         * LoginRequest
         * @description The account and its password.
         */
        LoginRequest: {
            /**
             * Login
             * @description The account's email or username.
             */
            login?: string | null;
            /**
             * Email
             * @deprecated
             * @description Deprecated alias of `login` (an email or a username). Send `login`.
             */
            email?: string | null;
            /**
             * Password
             * @description The account's password.
             */
            password: string;
        };
        /**
         * LoginResponse
         * @description The session token.
         */
        LoginResponse: {
            /**
             * Token
             * @description The session token: send it as `Authorization: Bearer <token>`.
             */
            token: string;
            /**
             * User Id
             * @description The account's id.
             */
            user_id: string;
        };
        /**
         * MeResponse
         * @description The signed-in account.
         */
        MeResponse: {
            /**
             * User Id
             * @description The account's id.
             */
            user_id: string;
            /**
             * Username
             * @description The account's username.
             */
            username: string;
            /**
             * Email
             * @description The account's email.
             */
            email: string | null;
            /**
             * Name
             * @description The account's display name.
             */
            name: string | null;
        };
        /**
         * MediumListResponse
         * @description The media.
         */
        MediumListResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The media.
             */
            data: components["schemas"]["MediumObject"][];
        };
        /**
         * MediumObject
         * @description A medium: a kind of writing.
         */
        MediumObject: {
            /**
             * Object
             * @description Always `medium`.
             * @default medium
             */
            object?: string;
            /**
             * Name
             * @description The medium's name, as you send it in `medium`.
             */
            name: string;
            /**
             * Description
             * @description What it covers.
             */
            description: string;
            /**
             * Subcategories
             * @description Kinds of writing it includes.
             */
            subcategories: string[];
        };
        /**
         * ModelStatsEntry
         * @description A face's compile and chat usage.
         */
        ModelStatsEntry: {
            /**
             * Compile Tokens Used
             * @description Source tokens compiled into this face in the current month.
             */
            compile_tokens_used: number;
            /**
             * Compile Tokens Synced
             * @description Source tokens compiled into this face in all.
             */
            compile_tokens_synced: number;
            /**
             * Compile Quota Reset At
             * @description When the monthly compile allowance resets, or null.
             */
            compile_quota_reset_at: string | null;
            /**
             * Last Synced At
             * @description When this face last finished a compile, or null if never.
             */
            last_synced_at: string | null;
            /**
             * Chat Input Tokens
             * @description Input tokens of chat with this face, all time.
             */
            chat_input_tokens: number;
            /**
             * Chat Output Tokens
             * @description Output tokens of chat with this face, all time.
             */
            chat_output_tokens: number;
            /**
             * Chat Total Cost Usd
             * @description What chat with this face has cost, in USD, all time.
             */
            chat_total_cost_usd: number;
            /**
             * Component Counts
             * @description How much the face holds: one count per kind of knowledge, in a fixed order. New kinds are added at the end.
             */
            component_counts?: number[] | null;
            /**
             * Compiled
             * @description True once a compile has added knowledge to the face. The field to read for whether a face has compiled anything.
             */
            compiled?: boolean | null;
            /**
             * Avatar Status
             * @description With `include=avatar`: `none`, `current`, or `stale` when the face has changed since its avatar was drawn.
             */
            avatar_status?: string | null;
            /**
             * Avatar Version
             * @description With `include=avatar`: the current avatar's version, for a URL that never changes (`.../avatar?v=<version>`).
             */
            avatar_version?: number | null;
            /**
             * Avatar Uploaded
             * @description With `include=avatar`: whether the owner uploaded a picture for the face.
             */
            avatar_uploaded?: boolean | null;
            /**
             * Usage
             * @description With `include=usage`: `{users_30d, tokens_30d}`, other accounts' use of the face over 30 days.
             */
            usage?: {
                [key: string]: number;
            } | null;
            /**
             * Updated At
             * @description When the face last changed in any way a card shows: renamed, published, locked, compiled, or given a new avatar. Pass it as `since` to fetch only what changed.
             */
            updated_at?: string | null;
            /**
             * Styles
             * @description The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.
             */
            readonly styles: string[];
        };
        /**
         * OpenAIDecisionAnswer
         * @description One answer, in the order the questions were asked. A yes-or-no question carries
         *     `probability`; `choice` and `score` carry the pick, `confidence` and `probabilities`; a
         *     question with no usable answer comes back as `refusal`.
         */
        OpenAIDecisionAnswer: {
            /**
             * Type
             * @description The question's type, or `refusal` when it has no usable answer.
             * @enum {string}
             */
            type: "predicate" | "choice" | "score" | "refusal";
            /**
             * Name
             * @description The question's name.
             */
            name: string;
            /**
             * Probability
             * @description For a yes-or-no question: the probability of yes, 0 to 1.
             */
            probability?: number | null;
            /**
             * Choice
             * @description For `choice`: the option picked.
             */
            choice?: string | null;
            /**
             * Score
             * @description For `score`: the level picked.
             */
            score?: number | null;
            /**
             * Confidence
             * @description For `choice` and `score`: the probability of the pick, 0 to 1.
             */
            confidence?: number | null;
            /**
             * Probabilities
             * @description For `choice` and `score`: each option's or level's probability.
             */
            probabilities?: components["schemas"]["OpenAIDecisionProbability"][] | null;
            /**
             * Refusal
             * @description For `refusal`: why there is no answer.
             */
            refusal?: string | null;
        };
        /**
         * OpenAIDecisionProbability
         * @description One option's or level's probability.
         */
        OpenAIDecisionProbability: {
            /**
             * Value
             * @description The option's value, or the level's index.
             */
            value: string | number;
            /**
             * Label
             * @description The level's label, for a score.
             */
            label?: string | null;
            /**
             * Probability
             * @description Its probability, 0 to 1.
             */
            probability: number;
        };
        /**
         * OpenAIDecisionsResponse
         * @description The answers, in the order the questions were asked, and the tokens counted, in OpenAI's
         *     Decisions format.
         */
        OpenAIDecisionsResponse: {
            /**
             * Id
             * @description The response's id, where the decision model gives one.
             */
            id?: string | null;
            /**
             * Object
             * @description Always `decision`.
             * @default decision
             * @constant
             */
            object?: "decision";
            /**
             * Model
             * @description The model, as sent.
             */
            model: string;
            /**
             * Answers
             * @description The answers, in the order the questions were asked.
             */
            answers?: components["schemas"]["OpenAIDecisionAnswer"][];
            /** @description The tokens counted. */
            usage: components["schemas"]["DecisionUsage"];
            /**
             * Answered By
             * @description The decision model that answered.
             */
            answered_by?: string | null;
            /**
             * Fallback
             * @description Present when the decision model that answered is not the one asked for: `{requested, answered_by}`.
             */
            fallback?: {
                [key: string]: string;
            } | null;
        };
        /**
         * PaymentMethodItem
         * @description A saved card.
         */
        PaymentMethodItem: {
            /**
             * Id
             * @description The card's id.
             */
            id: string;
            /**
             * Brand
             * @description The card's brand, e.g. `visa`.
             */
            brand: string | null;
            /**
             * Last4
             * @description The card number's last 4 digits.
             */
            last4: string | null;
            /**
             * Exp Month
             * @description The expiry month.
             */
            exp_month: number | null;
            /**
             * Exp Year
             * @description The expiry year.
             */
            exp_year: number | null;
            /**
             * Is Default
             * @description Whether this is the default card.
             */
            is_default: boolean;
        };
        /**
         * PaymentMethodsResponse
         * @description The saved cards and which is the default.
         */
        PaymentMethodsResponse: {
            /**
             * Default Payment Method
             * @description The default card's id, or null when no card is saved.
             */
            default_payment_method: string | null;
            /**
             * Payment Methods
             * @description The saved cards.
             */
            payment_methods: components["schemas"]["PaymentMethodItem"][];
        };
        /**
         * PlanChangeResponse
         * @description The plan before and after the change.
         */
        PlanChangeResponse: {
            /**
             * Plan
             * @description The plan now.
             */
            plan: string;
            /**
             * Previous Plan
             * @description The plan before.
             */
            previous_plan: string;
            /**
             * Status
             * @description The subscription's status.
             */
            status: string;
        };
        /**
         * PublishFaceRequest
         * @description Publish or unpublish.
         */
        PublishFaceRequest: {
            /**
             * Published
             * @description True to publish the face, false to unpublish it.
             */
            published: boolean;
        };
        /**
         * PublishFaceResponse
         * @description Whether the face is published now, and how others address it.
         */
        PublishFaceResponse: {
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Published
             * @description Whether it is published now.
             */
            published: boolean;
            /**
             * Handle
             * @description How every account addresses it, `<owner>:<alias>`, when published; else null.
             */
            handle?: string | null;
        };
        /**
         * PurgeResponse
         * @description What was deleted.
         */
        PurgeResponse: {
            /**
             * Deleted
             * @description True: the style was deleted.
             */
            deleted: boolean;
            /**
             * Self Face
             * @description The face, by alias.
             */
            self_face: string;
            /**
             * Versions Deleted
             * @description How many style versions were deleted.
             */
            versions_deleted: number;
            /**
             * Build Jobs Deleted
             * @description How many builds were deleted.
             */
            build_jobs_deleted: number;
            /**
             * Medium
             * @description The medium deleted, or null when every style was.
             */
            medium?: string | null;
            /**
             * Scoped
             * @description True when one medium was deleted and the face's other styles remain.
             * @default false
             */
            scoped?: boolean;
        };
        /**
         * ReactivateSubscriptionResponse
         * @description The subscription, renewing again.
         */
        ReactivateSubscriptionResponse: {
            /**
             * Cancel At Period End
             * @description False: the subscription renews again.
             */
            cancel_at_period_end: boolean;
            /**
             * Current Period End
             * @description When it next renews.
             */
            current_period_end: string | null;
        };
        /**
         * RegisterEmailRequest
         * @description A new account.
         */
        RegisterEmailRequest: {
            /**
             * Name
             * @description A display name; defaults to the username.
             */
            name?: string | null;
            /**
             * Email
             * @description The account's email. Must not be in use.
             */
            email: string;
            /**
             * Password
             * @description The account's password.
             */
            password: string;
            /**
             * Username
             * @description The account's username: public, it is the owner in every face handle, and it can't be changed later.
             */
            username: string;
            /**
             * Source
             * @description Where the sign-up came from, e.g. `cli`.
             */
            source?: string | null;
        };
        /**
         * RegisterResponse
         * @description The new account's session token.
         */
        RegisterResponse: {
            /**
             * Token
             * @description The session token: send it as `Authorization: Bearer <token>`.
             */
            token: string;
            /**
             * User Id
             * @description The new account's id.
             */
            user_id: string;
            /**
             * Activation Required
             * @description Whether the credit account still needs its first purchase of credits before paid requests succeed.
             * @default true
             */
            activation_required?: boolean;
            /**
             * Activation Checkout Url
             * @description The payment page for that first purchase, when there is one.
             */
            activation_checkout_url?: string | null;
        };
        /**
         * ReplaceFaceGroupsRequest
         * @description Every group the face should belong to.
         */
        ReplaceFaceGroupsRequest: {
            /**
             * Group Ids
             * @description Every group the face should belong to, by id. `[]` removes it from all.
             */
            group_ids: string[];
        };
        /**
         * ReportRequest
         * @description A source's version, as a sync saw it.
         */
        ReportRequest: {
            /**
             * Uri
             * @description The source, exactly as premises ref it.
             */
            uri: string;
            /**
             * Version
             * @description Its version now: opaque text, 1 to 256 characters.
             */
            version: string;
        };
        /**
         * ResetPasswordRequest
         * @description The reset token and the new password.
         */
        ResetPasswordRequest: {
            /**
             * Token
             * @description The token from the password-reset email.
             */
            token: string;
            /**
             * New Password
             * @description The new password, up to 64 characters.
             */
            new_password: string;
        };
        /**
         * RevertResponse
         * @description The style reverted, and the versions before and after.
         */
        RevertResponse: {
            /**
             * Self Face
             * @description The face, by alias.
             */
            self_face: string;
            /**
             * Medium
             * @description The medium whose style was reverted.
             */
            medium?: string | null;
            /**
             * From Version
             * @description The version that was active.
             */
            from_version: number;
            /**
             * To Version
             * @description The version active now.
             */
            to_version: number;
        };
        /**
         * RunList
         * @description Benchmark runs.
         */
        RunList: {
            /**
             * Runs
             * @description The runs, newest first.
             */
            runs: components["schemas"]["RunStatus"][];
        };
        /**
         * RunRequest
         * @description Compare a face you own against a reference model, on the face's own material.
         */
        RunRequest: {
            /**
             * Self Face
             * @description Alias of a face you own.
             */
            self_face: string;
            /**
             * Model
             * @description The model the face answers with.
             * @default gpt-5.6-terra
             */
            model?: string;
            /**
             * Reference Model
             * @description The model to compare the face against.
             * @default gpt-5.6-terra
             */
            reference_model?: string;
            /**
             * Rounds
             * @description How many rounds to run.
             * @default 100
             */
            rounds?: number;
            /**
             * Seed
             * @description Fixes which rounds are drawn, so two runs on the same face are comparable. Omit for a fresh draw.
             */
            seed?: number | null;
            /**
             * Max Spend Usd
             * @description A hard ceiling on what the run may spend. When it is reached the run stops and reports what it scored.
             */
            max_spend_usd?: number | null;
            /**
             * Dry Run
             * @description Return a price estimate without starting a run or spending anything.
             * @default false
             */
            dry_run?: boolean;
        } & {
            [key: string]: unknown;
        };
        /**
         * RunStatus
         * @description A benchmark run's status.
         */
        RunStatus: {
            /**
             * Run Id
             * @description The run's id.
             */
            run_id: string;
            /**
             * Self Face
             * @description The face benchmarked, by alias.
             */
            self_face: string;
            /**
             * Status
             * @description One of queued, running, done or failed.
             */
            status: string;
            /**
             * Model
             * @description The model the face answered with.
             */
            model: string;
            /**
             * Reference Model
             * @description The model it was compared with.
             */
            reference_model: string;
            /**
             * Progress
             * @description How far the run has got.
             */
            progress?: {
                [key: string]: unknown;
            } | null;
            /**
             * Result
             * @description When done: a summary of the result. The full result is at `.../results`.
             */
            result?: {
                [key: string]: unknown;
            } | null;
            /**
             * Error
             * @description When failed: what went wrong.
             */
            error?: string | null;
            /**
             * Created At
             * @description When the run started.
             */
            created_at?: string | null;
        };
        /**
         * SetTagsRequest
         * @description Tags.
         */
        SetTagsRequest: {
            /**
             * Tags
             * @description The tags: lowercase, 1 to 64 characters each, starting with a letter or digit, using `a-z 0-9: - _.`.
             */
            tags: string[];
        };
        /**
         * SetThreadMessagesRequest
         * @description The messages the thread should hold.
         */
        SetThreadMessagesRequest: {
            /**
             * Messages
             * @description Every message the thread should hold, in order.
             */
            messages: components["schemas"]["ThreadMessageInput"][];
        };
        /**
         * ShareFaceRequest
         * @description Every account to share the face with.
         */
        ShareFaceRequest: {
            /**
             * Shared With
             * @description Every account the face should be shared with, each a username or an email. An account left out loses access; `[]` stops sharing.
             */
            shared_with: string[];
        };
        /**
         * ShareFaceResponse
         * @description Who the face is shared with now.
         */
        ShareFaceResponse: {
            /**
             * Alias
             * @description The face, by alias.
             */
            alias: string;
            /**
             * Shared With
             * @description The accounts it is shared with now, by username.
             */
            shared_with: string[];
            /**
             * Handle
             * @description How those accounts address it: `<owner>:<alias>`.
             */
            handle?: string | null;
        };
        /**
         * SourceRef
         * @description One thread or document to build from, and the medium of writing it holds.
         */
        SourceRef: {
            /**
             * Id
             * @description The thread's or document's id.
             */
            id: string;
            /**
             * Medium
             * @description What the source is (one of `GET /v1/media`). Omit to use the medium the source already declares; a source that declares none is refused.
             */
            medium?: string | null;
            /**
             * Source Type
             * @description `thread` (the default) or `document`.
             * @default thread
             */
            source_type?: string;
        };
        /**
         * StandardResponse[Dict[str, str]]
         * @description The response: `success`, and the result in `data`.
         */
        StandardResponse_Dict_str__str__: {
            /**
             * Success
             * @description True when the request succeeded.
             */
            success: boolean;
            /**
             * Messages
             * @description Notes about the request.
             * @default []
             */
            messages?: string[] | null;
            /**
             * Data
             * @description The result.
             */
            data?: {
                [key: string]: string;
            } | null;
            /**
             * Error
             * @description What went wrong, when it did.
             */
            error?: string | components["schemas"]["DetailedError"] | null;
            /**
             * Meta
             * @description More about the response, where there is more.
             */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * StandardResponse[LoginResponse]
         * @description The response: `success`, and the result in `data`.
         */
        StandardResponse_LoginResponse_: {
            /**
             * Success
             * @description True when the request succeeded.
             */
            success: boolean;
            /**
             * Messages
             * @description Notes about the request.
             * @default []
             */
            messages?: string[] | null;
            /** @description The result. */
            data?: components["schemas"]["LoginResponse"] | null;
            /**
             * Error
             * @description What went wrong, when it did.
             */
            error?: string | components["schemas"]["DetailedError"] | null;
            /**
             * Meta
             * @description More about the response, where there is more.
             */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * StandardResponse[MeResponse]
         * @description The response: `success`, and the result in `data`.
         */
        StandardResponse_MeResponse_: {
            /**
             * Success
             * @description True when the request succeeded.
             */
            success: boolean;
            /**
             * Messages
             * @description Notes about the request.
             * @default []
             */
            messages?: string[] | null;
            /** @description The result. */
            data?: components["schemas"]["MeResponse"] | null;
            /**
             * Error
             * @description What went wrong, when it did.
             */
            error?: string | components["schemas"]["DetailedError"] | null;
            /**
             * Meta
             * @description More about the response, where there is more.
             */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * StandardResponse[RegisterResponse]
         * @description The response: `success`, and the result in `data`.
         */
        StandardResponse_RegisterResponse_: {
            /**
             * Success
             * @description True when the request succeeded.
             */
            success: boolean;
            /**
             * Messages
             * @description Notes about the request.
             * @default []
             */
            messages?: string[] | null;
            /** @description The result. */
            data?: components["schemas"]["RegisterResponse"] | null;
            /**
             * Error
             * @description What went wrong, when it did.
             */
            error?: string | components["schemas"]["DetailedError"] | null;
            /**
             * Meta
             * @description More about the response, where there is more.
             */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * SubscriptionResponse
         * @description The account's plan and subscription.
         */
        SubscriptionResponse: {
            /**
             * Plan
             * @description The plan: `free`, `connect` or `pro`.
             */
            plan: string;
            /**
             * Status
             * @description The subscription's status, e.g. `active` or `past_due`.
             */
            status: string;
            /**
             * Face Count
             * @description How many faces you have.
             */
            face_count: number;
            /**
             * Face Limit
             * @description The most faces the plan allows, or null for no limit.
             */
            face_limit: number | null;
            /**
             * Current Period End
             * @description When the current period ends: the renewal date.
             */
            current_period_end: string | null;
            /**
             * Is Active
             * @description Whether the subscription is in effect.
             */
            is_active: boolean;
            /**
             * Cancel At Period End
             * @description True when it is cancelled and ends at `current_period_end`.
             * @default false
             */
            cancel_at_period_end?: boolean;
            /**
             * Allowances
             * @description The plan's allowances, each `{limit, used, remaining, resets_at}`. Null on the free plan, which pays as it goes.
             */
            allowances?: {
                [key: string]: {
                    [key: string]: unknown;
                };
            } | null;
            /**
             * Rates
             * @description The pay-as-you-go prices, per million tokens.
             */
            rates?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * SupportedModelListResponse
         * @description The models.
         */
        SupportedModelListResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The models.
             */
            data: components["schemas"]["SupportedModelObject"][];
        };
        /**
         * SupportedModelObject
         * @description A model you can call, and its prices as charged.
         */
        SupportedModelObject: {
            /**
             * Id
             * @description The model's id, as you name it in `model`.
             */
            id: string;
            /**
             * Object
             * @description Always `model`.
             * @default model
             */
            object?: string;
            /**
             * Provider
             * @description The lab that made the model.
             */
            provider: string;
            /**
             * Owned By
             * @description The lab that made the model (the same as `provider`).
             * @default
             */
            owned_by?: string;
            /**
             * Endpoint
             * @description The main route that serves the model.
             * @default /v1/chat/completions
             */
            endpoint?: string;
            /**
             * Endpoints
             * @description Every route that serves the model.
             */
            endpoints?: string[];
            /**
             * Kind
             * @description What the model is for: `upstream` (a maestro, written after a face), `chat`, `decision`, `compile` or `image`.
             * @default chat
             */
            kind?: string;
            /**
             * Layer
             * @description `upstream` for the maestros, which steer a face, and `downstream` for the models that write the answer. A call to `@<owner>~<face>:maestro-1/<model>` pays for both.
             * @default downstream
             */
            layer?: string;
            /**
             * Steering
             * @description A maestro's price for steering a face over a downstream model: its routes, input price per million tokens, fixed price per call and what its tokens count. Null for other models.
             */
            steering?: {
                [key: string]: unknown;
            } | null;
            /**
             * Codex Eligible
             * @description True when, on the Connect plan with a linked ChatGPT account, the model runs on that account at no charge through `POST /v1/responses`.
             * @default false
             */
            codex_eligible?: boolean;
            /**
             * Input Cost Per Million Tokens
             * @description The price per million input tokens, in USD, as charged.
             */
            input_cost_per_million_tokens?: number | null;
            /**
             * Cached Input Cost Per Million Tokens
             * @description The price per million input tokens read from the prompt cache, for models that cache. Null otherwise.
             */
            cached_input_cost_per_million_tokens?: number | null;
            /**
             * Cache Write Cost Per Million Tokens
             * @description The price per million input tokens written to the prompt cache, for models that cache. Null otherwise.
             */
            cache_write_cost_per_million_tokens?: number | null;
            /**
             * Output Cost Per Million Tokens
             * @description The price per million output tokens, in USD, as charged.
             */
            output_cost_per_million_tokens?: number | null;
            /**
             * Billing Unit
             * @description Null for a model priced per token; `per_hour` for one priced by time.
             */
            billing_unit?: string | null;
            /**
             * Unit Cost Usd
             * @description For a model not priced per token: its price per unit.
             */
            unit_cost_usd?: number | null;
            /**
             * Billing Applies To
             * @description Which tokens the price applies to: `input`, `output` or `both`; null for both.
             */
            billing_applies_to?: string | null;
            /**
             * Added Tokens Per Request
             * @description Tokens added to every request's input count before it is priced. Null for most models.
             */
            added_tokens_per_request?: number | null;
            /**
             * Token Basis
             * @description What the listed price counts: `source` (the text compiled, each time it compiles), `processed` (every token a run processed for you), or null for the request's own tokens.
             */
            token_basis?: string | null;
            /**
             * Included Tokens Per Month
             * @description Tokens each plan includes per month before the listed price applies, by plan. Null when no plan includes any.
             */
            included_tokens_per_month?: {
                [key: string]: number;
            } | null;
            /**
             * Rush Input Cost Per Million Tokens
             * @description The compile model's rush price per million source tokens. Null for every other model.
             */
            rush_input_cost_per_million_tokens?: number | null;
            /**
             * Max Input Tokens
             * @description The most input the model takes, in tokens, where known.
             */
            max_input_tokens?: number | null;
            /**
             * Max Request Tokens With Face
             * @description The most a request to a face on this model may carry, in tokens. Null for models that are not chat models.
             */
            max_request_tokens_with_face?: number | null;
        };
        /**
         * SystemOneAnswer
         * @description One answer, keyed by its question's id. `noul` answers carry `noul` (the probability of
         *     yes); `choice` and `score` carry the pick, `confidence` and `probabilities`.
         */
        SystemOneAnswer: {
            /**
             * Type
             * @description The question's type: `noul`, `choice` or `score`.
             * @enum {string}
             */
            type: "noul" | "choice" | "score";
            /**
             * Noul
             * @description For `noul`: the probability of yes, 0 to 1.
             */
            noul?: number | null;
            /**
             * Choice
             * @description For `choice`: the option picked.
             */
            choice?: string | null;
            /**
             * Score
             * @description For `score`: the level picked.
             */
            score?: number | null;
            /**
             * Confidence
             * @description For `choice` and `score`: the probability of the pick, 0 to 1.
             */
            confidence?: number | null;
            /**
             * Probabilities
             * @description For `choice` and `score`: each option's or level's probability.
             */
            probabilities?: {
                [key: string]: number;
            } | null;
        };
        /**
         * SystemOneResponse
         * @description The answers, keyed by question id, and the tokens counted, in the System One format.
         */
        SystemOneResponse: {
            /**
             * Model
             * @description The model, as sent.
             */
            model: string;
            /**
             * Answers
             * @description The answers, keyed by question id.
             */
            answers?: {
                [key: string]: components["schemas"]["SystemOneAnswer"];
            };
            /** @description The tokens counted. */
            usage: components["schemas"]["DecisionUsage"];
            /**
             * Answered By
             * @description The decision model that answered.
             */
            answered_by?: string | null;
            /**
             * Fallback
             * @description Present when the decision model that answered is not the one asked for: `{requested, answered_by}`.
             */
            fallback?: {
                [key: string]: string;
            } | null;
        };
        /**
         * TagsResponse
         * @description Tags.
         */
        TagsResponse: {
            /**
             * Tags
             * @description The tags, lowercase.
             */
            tags: string[];
        };
        /**
         * ThreadMessageInput
         * @description One message to write into a thread.
         */
        ThreadMessageInput: {
            /**
             * Role
             * @description `user` for the person's words, `assistant` for the other side.
             * @enum {string}
             */
            role: "user" | "assistant";
            /**
             * Content
             * @description The message text.
             */
            content: string;
            /**
             * Name
             * @description Speaker label, e.g. the person's name in a multi-party transcript. Optional.
             */
            name?: string | null;
        };
        /**
         * TopupRequest
         * @description How much to add, and which card to charge.
         */
        TopupRequest: {
            /**
             * Amount Usd
             * @description The amount to add, in USD: at least 1.00, in whole cents.
             */
            amount_usd: number;
            /**
             * Allow Duplicate
             * @description Allow a second top-up of the same amount shortly after the first. Without it, one is refused (409) as a likely double click.
             * @default false
             */
            allow_duplicate?: boolean;
            /**
             * Payment Method Id
             * @description A saved card to charge, from `GET /v1/billing/payment-methods`. Omit to charge the default.
             */
            payment_method_id?: string | null;
        };
        /**
         * TopupResponse
         * @description The balance after the top-up.
         */
        TopupResponse: {
            /**
             * Success
             * @description True when the top-up went through.
             */
            success: boolean;
            /**
             * New Balance Usd
             * @description The balance after it, in USD.
             */
            new_balance_usd: number;
            /**
             * Frozen
             * @description Whether the account is still frozen.
             */
            frozen: boolean;
        };
        /**
         * UpdateAPIKeyRequest
         * @description The API key's fields to change: a field left out or null is unchanged.
         */
        UpdateAPIKeyRequest: {
            /**
             * Name
             * @description Label for the key. At most 255 characters.
             */
            name?: string | null;
            /**
             * Budget Usd
             * @description Lifetime spend cap in USD. Null leaves it unchanged.
             */
            budget_usd?: number | null;
            /**
             * Reset Spent
             * @description Set what the key has spent back to 0.
             * @default false
             */
            reset_spent?: boolean;
            /**
             * Allowed Face Ids
             * @description Replace the faces this key may use, by alias. Null leaves them unchanged.
             */
            allowed_face_ids?: string[] | null;
            /**
             * Allowed Llm Models
             * @description Replace the models this key may call. Null leaves them unchanged.
             */
            allowed_llm_models?: string[] | null;
            /**
             * Clear Face Allowlist
             * @description Let the key use all your faces again.
             * @default false
             */
            clear_face_allowlist?: boolean;
            /**
             * Clear Llm Allowlist
             * @description Let the key call every model again.
             * @default false
             */
            clear_llm_allowlist?: boolean;
            /**
             * Clear Budget
             * @description Remove the key's spend cap.
             * @default false
             */
            clear_budget?: boolean;
        };
        /**
         * UpdateFaceRequest
         * @description The face's fields to change: a field left out or null is unchanged.
         */
        UpdateFaceRequest: {
            /**
             * Name
             * @description A new display name.
             */
            name?: string | null;
            /**
             * Specialty
             * @description What the face is known for; "" clears it.
             */
            specialty?: string | null;
            /**
             * Description
             * @description A new description; "" clears it.
             */
            description?: string | null;
            /**
             * Basic Facts
             * @description New basic facts.
             */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /**
             * Formula
             * @description A new formula, for a composite face.
             */
            formula?: string | null;
            /**
             * Profile Addendum
             * @description New text added after the profile; "" clears it.
             */
            profile_addendum?: string | null;
            /**
             * State
             * @description The id of a state you own (`fs_...`) to give the face; `null` or "" clears it. A face has one state and a state one face: giving a face another state lets its old one go, a state that belongs to another face is refused (409), and only a state's owner can give it to a face (403 for a state you can read but do not own).
             */
            state?: string | null;
        };
        /**
         * UpdateGroupRequest
         * @description The group's fields to change: a field left out or null is unchanged.
         */
        UpdateGroupRequest: {
            /**
             * Name
             * @description A new name.
             */
            name?: string | null;
            /**
             * Description
             * @description A new description; "" clears it.
             */
            description?: string | null;
            /**
             * Protocol
             * @description A new protocol; "" clears it.
             */
            protocol?: string | null;
        };
        /**
         * UpdateMeRequest
         * @description The current password and the new email.
         */
        UpdateMeRequest: {
            /**
             * Current Password
             * @description The account's current password.
             */
            current_password: string;
            /**
             * Username
             * @description Ignored when it equals the current username; any other value is refused, a username can't be changed.
             */
            username?: string | null;
            /**
             * Email
             * @description The new email.
             */
            email?: string | null;
        };
        /**
         * UpdateThreadRequest
         * @description The thread's fields to change: a field left out is unchanged.
         */
        UpdateThreadRequest: {
            /**
             * Label
             * @description A new label.
             */
            label?: string | null;
            /**
             * Medium
             * @description The medium the thread should be read as (one of `GET /v1/media`); null clears it, so the medium its messages declared applies.
             */
            medium?: string | null;
        };
        /**
         * UploadDocumentResult
         * @description The document created from the upload.
         */
        UploadDocumentResult: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Document Id
             * @description The document's id.
             */
            document_id: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Label
             * @description The source's label.
             */
            label: string;
            /**
             * Source
             * @description How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.
             */
            source: string;
            /**
             * Version
             * @description The document's current revision. Changes when its text changes.
             */
            version: number;
            /**
             * Content
             * @description The document's text.
             */
            content: string;
            /**
             * Token Count
             * @description How many tokens the source holds. A preview: nothing is charged until it compiles.
             */
            token_count: number;
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Synced
             * @description True when the current revision has been compiled.
             */
            synced: boolean;
            /**
             * Synced Version
             * @description Which revision the compile ran on. Null means this source has never been compiled. Lower than `version` means the text has been edited since.
             */
            synced_version?: number | null;
            /**
             * Synced At
             * @description When this document was last compiled. Null means never, or compiled before the instant was recorded.
             */
            synced_at?: string | null;
            /**
             * Read Only
             * @description True when the source is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Perspective
             * @description `first-person` when the face wrote it, `third-person` when it is about the face.
             * @default first-person
             */
            perspective?: string;
            /**
             * Created At
             * Format: date-time
             * @description When it was created.
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             * @description When it was last changed.
             */
            updated_at: string;
            /**
             * Medium
             * @description What the document is, as declared, or null when nothing was.
             */
            medium?: string | null;
            /**
             * Warnings
             * @description Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Error Code
             * @description Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.
             */
            error_code?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Word Count
             * @description Documents: the text's length in words, counted as the minimum-length rule counts it.
             */
            word_count?: number | null;
            /**
             * Compile Min Words
             * @description Documents: the fewest words a document needs to compile, or null when there is no minimum.
             */
            compile_min_words?: number | null;
            /**
             * Style
             * @description When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.
             */
            style?: {
                [key: string]: unknown;
            } | null;
            /**
             * Type
             * @description Always `document`.
             * @default document
             */
            type?: string;
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * UploadThreadResult
         * @description The thread created from the upload, and what in the file did not become a message.
         */
        UploadThreadResult: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /**
             * Thread Id
             * @description The thread's id.
             */
            thread_id: string;
            /**
             * Label
             * @description The source's label.
             */
            label: string;
            /**
             * Alias
             * @description The face's alias.
             */
            alias: string;
            /**
             * Source
             * @description How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.
             */
            source: string;
            /**
             * Messages
             * @description The thread's messages, in order.
             */
            messages: components["schemas"]["CompileMessageObject"][];
            /**
             * Message Count
             * @description How many messages the thread holds.
             */
            message_count: number;
            /**
             * Messages Archived
             * @description How many messages the last compile read; 0 when never compiled.
             */
            messages_archived: number;
            /**
             * Synced
             * @description True when every message has been compiled.
             */
            synced: boolean;
            /**
             * Synced At
             * @description When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.
             */
            synced_at?: string | null;
            /**
             * Version
             * @description The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.
             * @default 1
             */
            version?: number;
            /**
             * Synced Version
             * @description The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.
             */
            synced_version?: number | null;
            /**
             * Token Count
             * @description How many tokens the messages hold. A preview: nothing is charged until it compiles.
             */
            token_count: number;
            /**
             * Tokens Used
             * @description Source tokens compiled on this account in the plan's current month.
             */
            tokens_used: number;
            /**
             * Tokens Limit
             * @description The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.
             */
            tokens_limit: number;
            /**
             * Interviewer Billing Source
             * @description How the interviewer would be paid next: `oauth` or `credits`.
             */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @description True when the source is locked: edits to it are refused.
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             * @description When it was created.
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             * @description When it was last changed.
             */
            updated_at: string;
            /**
             * Corpus Medium
             * @description Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.
             */
            corpus_medium?: string | null;
            /**
             * Medium
             * @description The medium you set for the thread, or null for none (then `corpus_medium` applies).
             */
            medium?: string | null;
            /**
             * Stall Reason
             * @description Why a compile stopped, when it did; null while it is healthy.
             */
            stall_reason?: string | null;
            /**
             * Finishing
             * @description True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.
             * @default false
             */
            finishing?: boolean;
            /**
             * Current Counts
             * @description How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.
             */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @description Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.
             * @default true
             */
            compilable?: boolean;
            /**
             * Compile Blocked Reason
             * @description Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.
             */
            compile_blocked_reason?: string | null;
            /**
             * Type
             * @description Always `thread`.
             * @default thread
             */
            type?: string;
            /**
             * Warning Count
             * @description How many problems were found in the file.
             * @default 0
             */
            warning_count?: number;
            /**
             * Warnings
             * @description What did not become a message, each with a `code` (e.g. `unattributed_lines`, `face_speaker_not_found`) and a message. The list may be capped; `warning_count` is exact.
             * @default []
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /**
             * Status
             * @description One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.
             *     `transcribing` appears only on an older upload still being prepared.
             */
            readonly status: string;
            /**
             * Progress
             * @description How far the compile has got, from 0 to 1. 1 only when `compiled`.
             */
            readonly progress: number;
            /**
             * Starts At
             * @description The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it
             *     starts at once.
             */
            readonly starts_at: string | null;
            /**
             * Rush
             * @description True when this compile was queued as a rush: it starts as soon as possible, at the
             *     rush rate only if it starts before its scheduled start would have come.
             */
            readonly rush: boolean;
        };
        /**
         * UsageQueryResponse
         * @description Usage, one row per group, and the totals.
         */
        UsageQueryResponse: {
            /**
             * Rows
             * @description One row per group.
             */
            rows: components["schemas"]["UsageRow"][];
            /** @description The totals over every row. */
            totals: components["schemas"]["UsageRow"];
        };
        /**
         * UsageRow
         * @description Usage for one group.
         */
        UsageRow: {
            /**
             * Group Key
             * @description The value this row groups by: an id, a model, an alias or a date.
             */
            group_key: string;
            /**
             * Group Label
             * @description A readable label for it.
             */
            group_label: string;
            /**
             * Input Tokens
             * @description Input tokens; null when the row's requests were not priced by token.
             */
            input_tokens: number | null;
            /**
             * Output Tokens
             * @description Output tokens; null when the row's requests were not priced by token.
             */
            output_tokens: number | null;
            /**
             * Total Cost Usd
             * @description What you were charged, in USD.
             */
            total_cost_usd: number;
            /**
             * Request Count
             * @description How many requests.
             */
            request_count: number;
        };
        /**
         * UserCard
         * @description An account, as a list of accounts shows it.
         */
        UserCard: {
            /**
             * Object
             * @description Always `user`.
             * @default user
             */
            object?: string;
            /**
             * Username
             * @description The account's username.
             */
            username: string;
            /**
             * Name
             * @description Its display name, or null.
             */
            name?: string | null;
            /**
             * Description
             * @description Its description, or null.
             */
            description?: string | null;
            /**
             * Created
             * @description When it joined, in Unix seconds.
             */
            created?: number | null;
            /**
             * Is Following
             * @description Whether you follow it. Null on your own row.
             */
            is_following?: boolean | null;
        };
        /**
         * UserDetail
         * @description An account's public profile.
         */
        UserDetail: {
            /**
             * Object
             * @description Always `user`.
             * @default user
             */
            object?: string;
            /**
             * Username
             * @description The account's username.
             */
            username: string;
            /**
             * Name
             * @description Its display name, or null.
             */
            name?: string | null;
            /**
             * Description
             * @description Its description, or null.
             */
            description?: string | null;
            /**
             * Created
             * @description When it joined, in Unix seconds.
             */
            created?: number | null;
            /**
             * Is Following
             * @description Whether you follow it. Null when it is your own account.
             */
            is_following?: boolean | null;
            /**
             * @description How many accounts it follows and how many follow it.
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
        };
        /**
         * UserListResponse
         * @description A page of accounts, and the counts of the account whose list it is.
         */
        UserListResponse: {
            /**
             * Object
             * @description Always `list`.
             * @default list
             */
            object?: string;
            /**
             * Data
             * @description The accounts on this page.
             */
            data: components["schemas"]["UserCard"][];
            /**
             * @description The counts of the account whose list this is.
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
            /**
             * Next Cursor
             * @description Pass as `cursor` for the next page; absent on the last one.
             */
            next_cursor?: string | null;
            /**
             * Has More
             * @description Whether there is another page.
             * @default false
             */
            has_more?: boolean;
        };
        /**
         * UserPreferencesPatchRequest
         * @description The preferences to change: a field left out is unchanged.
         */
        UserPreferencesPatchRequest: {
            /**
             * Api Fallback
             * @description When a linked ChatGPT account cannot serve a request, pay for it from credits instead of refusing it.
             */
            api_fallback?: boolean | null;
            /**
             * Auto Style
             * @description `on`, `off`, or `default` (back to the plan's default).
             */
            auto_style?: string | null;
            /**
             * Auto Style Thresholds
             * @description Per medium, how many words of new writing start an automatic style build. A null value resets that medium to its default.
             */
            auto_style_thresholds?: {
                [key: string]: number | null;
            } | null;
        };
        /**
         * UserPreferencesResponse
         * @description The account's preferences.
         */
        UserPreferencesResponse: {
            /**
             * Api Fallback
             * @description When a linked ChatGPT account cannot serve a request, pay for it from credits instead of refusing it.
             */
            api_fallback: boolean;
            /**
             * Auto Style
             * @description Whether style builds run automatically for this account: the setting, or the plan's default when it is not set.
             * @default false
             */
            auto_style?: boolean;
            /**
             * Auto Style Setting
             * @description What is set: `on`, `off`, or null for the plan's default.
             */
            auto_style_setting?: string | null;
            /**
             * Auto Style Thresholds
             * @description For each medium, how many words of new writing start an automatic style build.
             * @default {}
             */
            auto_style_thresholds?: {
                [key: string]: number;
            };
        };
        /**
         * VersionInfo
         * @description One kept style version.
         */
        VersionInfo: {
            /**
             * Version
             * @description The version's number, counted per medium.
             */
            version: number;
            /**
             * Medium
             * @description The medium the style is for. Null for one built before media were recorded.
             */
            medium?: string | null;
            /**
             * Active
             * @description Whether this is the active style for its medium.
             */
            active: boolean;
            /**
             * Can Revert
             * @description Whether `POST /v1/style/versions/revert` would succeed for this medium now.
             * @default false
             */
            can_revert?: boolean;
            /**
             * Model
             * @description The model the style was built with.
             */
            model?: string | null;
            /**
             * Created At
             * @description When it was built.
             */
            created_at?: string | null;
            /**
             * Sources Printed
             * @description How many sources the build read, or null when not recorded.
             */
            sources_printed?: number | null;
            /**
             * Job Id
             * @description The build that made it.
             */
            job_id?: string | null;
        };
        /**
         * VersionsResponse
         * @description A face's kept style versions.
         */
        VersionsResponse: {
            /**
             * Self Face
             * @description The face, by alias.
             */
            self_face: string;
            /**
             * Versions
             * @description The kept versions: per medium, the active one and the one before it.
             */
            versions: components["schemas"]["VersionInfo"][];
        };
        /**
         * DecisionQuestion
         * @description One question, in the System One format.
         */
        DecisionQuestion: {
            /**
             * Type
             * @description `noul` (yes or no), `choice` (one of several options) or `score` (a level on a scale).
             * @enum {string}
             */
            type: "noul" | "choice" | "score";
            /**
             * Instructions
             * @description The question, as text or structured content.
             */
            instructions: string | {
                [key: string]: unknown;
            } | unknown[];
            /**
             * Criteria
             * @description By type: for `noul`, optionally `{"true":..., "false":...}`; for `choice`, `{option: description or null}` with 2 to 255 options; for `score`, the level descriptions in order, 2 to 10 levels.
             * @default null
             */
            criteria?: {
                [key: string]: string | {
                    [key: string]: unknown;
                } | unknown[] | null;
            } | (string | {
                [key: string]: unknown;
            } | unknown[])[] | null;
        };
        /**
         * DecisionsRequest
         * @description A decision request in the System One format: the state and the questions, keyed by id.
         */
        DecisionsRequest: {
            /**
             * Model
             * @description `@<owner>~<face>:maestro-1/<decision model>`, a composite of faces in its place, or a decision model alone, which the default face `@seed` steers.
             */
            model: string;
            /**
             * State
             * @description The state the face is deciding in, as text or structured content.
             */
            state: string | {
                [key: string]: unknown;
            } | unknown[];
            /**
             * Questions
             * @description The questions, keyed by an id of your choosing; the answers come back under the same ids.
             */
            questions?: {
                [key: string]: components["schemas"]["DecisionQuestion"];
            };
            causal_state?: components["schemas"]["CausalStateInput"];
        };
        /**
         * OpenAIChoiceOption
         * @description One option of a choice question.
         */
        OpenAIChoiceOption: {
            /**
             * Value
             * @description The option.
             */
            value: string;
            /**
             * Description
             * @description What choosing it means.
             * @default null
             */
            description?: string | null;
        };
        /**
         * OpenAIDecisionQuestion
         * @description One question. `choices` goes with a choice question and `levels` (lowest first) with a
         *     score; a yes-or-no question takes neither.
         */
        OpenAIDecisionQuestion: {
            /**
             * Type
             * @description The kind of question: yes or no, `choice` or `score`.
             * @enum {string}
             */
            type: "predicate" | "choice" | "score";
            /**
             * Name
             * @description The question's name; its answer carries the same name.
             */
            name: string;
            /**
             * Instructions
             * @description The question: text, or a list of `input_text` parts read in order.
             */
            instructions: string | components["schemas"]["OpenAIInputText"][];
            /**
             * Choices
             * @description For a `choice` question: the options.
             * @default null
             */
            choices?: components["schemas"]["OpenAIChoiceOption"][] | null;
            /**
             * Levels
             * @description For a `score` question: the levels, lowest first.
             * @default null
             */
            levels?: components["schemas"]["OpenAIScoreLevel"][] | null;
        };
        /**
         * OpenAIInputMessage
         * @description A message of the state.
         */
        OpenAIInputMessage: {
            /**
             * Role
             * @description Always `user`.
             * @default user
             * @constant
             */
            role?: "user";
            /**
             * Content
             * @description The message: text, or a list of `input_text` parts.
             */
            content: string | components["schemas"]["OpenAIInputText"][];
        };
        /**
         * OpenAIInputText
         * @description A text part.
         */
        OpenAIInputText: {
            /**
             * Type
             * @description Always `input_text`.
             * @constant
             */
            type: "input_text";
            /**
             * Text
             * @description The text.
             */
            text: string;
        };
        /**
         * OpenAIScoreLevel
         * @description One level of a score question.
         */
        OpenAIScoreLevel: {
            /**
             * Label
             * @description The level's label.
             */
            label: string;
            /**
             * Description
             * @description What the level means.
             * @default null
             */
            description?: string | null;
        };
        /**
         * OpenAIDecisionsRequest
         * @description A decision request in OpenAI's Decisions format: the state as `input` and an array of
         *     `questions`. An image anywhere in it is refused with a 422.
         */
        OpenAIDecisionsRequest: {
            /**
             * Model
             * @description `@<owner>~<face>:maestro-1/<decision model>`, a composite of faces in its place, or a decision model alone, which the default face `@seed` steers.
             */
            model: string;
            /**
             * Input
             * @description The state, under the name OpenAI's Decisions format uses: text, or an array of messages.
             */
            input: string | (components["schemas"]["OpenAIInputMessage"] | {
                [key: string]: unknown;
            })[];
            /**
             * Questions
             * @description The questions, answered in order.
             */
            questions?: (components["schemas"]["OpenAIDecisionQuestion"] | {
                [key: string]: unknown;
            })[];
            /**
             * Prompt Cache Key
             * @description Only with a decision model that caches prompts (one with a cached input price in `GET /v1/models?kind=decision`): a key for requests that share a prompt, as in OpenAI's Decisions format. Refused with any other model.
             * @default null
             */
            prompt_cache_key?: string | null;
            /**
             * Prompt Cache Options
             * @description Only with a decision model that caches prompts: cache options, as in OpenAI's Decisions format. Refused with any other model.
             * @default null
             */
            prompt_cache_options?: {
                [key: string]: unknown;
            } | null;
            /**
             * Safety Identifier
             * @description Only with a decision model that caches prompts: an identifier for your end user, as in OpenAI's Decisions format. Refused with any other model.
             * @default null
             */
            safety_identifier?: string | null;
            causal_state?: components["schemas"]["CausalStateInput"];
        };
        /**
         * ChoicesRequest
         * @description The face, the state and the question to propose options for.
         */
        ChoicesRequest: {
            /**
             * Model
             * @description `@<owner>~<face>:maestro-1` (or `maestro-1-fast`), or a composite of faces in place of the face, e.g. `(@you~a | @you~b):maestro-1`.
             */
            model: string;
            /**
             * State
             * @description The state: the text content you ask a virtual model to consider. It can be the same context you give a typical chat or decision model: messages, tool calls, structured prompts, retrieved document chunks, and so on. Up to 14,000 tokens here. It goes in `state` on /v1/choices and /v1/systemone, and in `input` on /v1/decisions (the field name of OpenAI's Decisions format, the only exception). To have the model read one of your causal states as well, name it in `causal_state`: the parts you ask for (graph, log, query, keys, synopsis) are read after this text, and the reply is written into that state's log.
             * @default null
             */
            state?: string | {
                [key: string]: unknown;
            } | unknown[] | null;
            /**
             * Instructions
             * @description The question the options answer. Leave it out to get the question the face would ask.
             * @default null
             */
            instructions?: string | {
                [key: string]: unknown;
            } | unknown[] | null;
            /**
             * Max Choices
             * @description The most options to return, 1 to 32 (default 8). The face may propose fewer.
             * @default 8
             */
            max_choices?: number;
            /**
             * Hint
             * @description Not accepted: options you already have go in `state` or the question (422).
             * @default null
             */
            hint?: {
                [key: string]: string | {
                    [key: string]: unknown;
                } | unknown[] | null;
            } | null;
            causal_state?: components["schemas"]["CausalStateInput"];
        };
        /**
         * CreateStateRequest
         * @description A new state's name and description, both optional.
         */
        CreateStateRequest: {
            /** @description A name for finding the state again; null or "" is none. */
            name?: string | null;
            /** @description What the state is about, searched with its name; null or "" is none. */
            description?: string | null;
        };
        /**
         * UpdateStateRequest
         * @description The fields to change: a field left out is unchanged.
         */
        UpdateStateRequest: {
            /** @description A name for finding the state again; null or "" is none. */
            name?: string | null;
            /** @description What the state is about, searched with its name; null or "" is none. */
            description?: string | null;
        };
        /**
         * ForkStateRequest
         * @description Where to copy up to, and the copy's name and description.
         */
        ForkStateRequest: {
            /** @description The log item to copy up to and including (an id from GET /v1/states/{state_id}/history); without it, everything. It must be the last item of the write it belongs to: a 422 names that item otherwise. */
            at?: string;
            /** @description The copy's name; defaults to the original's. */
            name?: string | null;
            /** @description The copy's description; defaults to the original's. */
            description?: string | null;
        };
        /**
         * State
         * @description A state.
         */
        State: {
            /**
             * @description Always `state`.
             * @constant
             */
            object?: "state";
            /** @description The state's id. */
            id?: string;
            /** @description Its name, or null. */
            name?: string | null;
            /** @description Its description, or null. */
            description?: string | null;
            /** @description Present on a fork: the state it was copied from (`id`) and the log item it was copied up to (`at`, null for everything). */
            forked_from?: {
                /** @description The original state's id. */
                id?: string;
                /** @description The log item copied up to, or null for everything. */
                at?: string | null;
            };
            /** @description The username of the account that owns it. */
            owner?: string;
            /**
             * @description What you can do with it: `owner` (everything), `write` (shared with you: read and write) or `read` (published: read and fork).
             * @enum {string}
             */
            access?: "owner" | "write" | "read";
            /** @description Its owner only: the accounts it is shared with, by username, and `*` when it is shared with every account. */
            shared_with?: string[];
            /** @description Its owner only: whether every account can read it. */
            published?: boolean;
            /** @description `open`. A closed or expired state is not returned: it is a 404. */
            status?: string;
            /**
             * Format: date-time
             * @description When it was opened.
             */
            created_at?: string | null;
            /**
             * Format: date-time
             * @description When it was last used.
             */
            last_used_at?: string | null;
            /**
             * Format: date-time
             * @description When it expires: its items are deleted then.
             */
            expires_at?: string | null;
            /** @description Present when the graph, `query`, `keys` or `synopsis` was read: the premises in force (`premises`, each once, with its `key`, `value`, `kind`, `needs`, `status` (verified, open, refuted, or expired: verified once, but its `ttl_seconds` has passed since), `context`, and with a TTL `ttl_seconds`, `verified_at` and `verified_until`), how many are left out (`not_shown`), the faces its premises name (`faces`: each `@owner~name` with the `keys` that name it) and, with `query`, the closest ones (`matches`). */
            graph?: Record<string, never>;
            /** @description Present when `log` was read: a page of log items, each with its `id`, `type`, `author` and `created_at`; a premise change is a `premise` call and its output, which holds the reading in force, its `status`, what it replaced (`was`) and what it reopened (`reopened`). */
            log?: Record<string, never>;
            /** @description Present when `synopsis` was read: the next goal to work on (`next`), what blocks it (`frontier`), what can be worked on now (`ready`, `groups`) and who holds what (`tasks`). */
            synopsis?: Record<string, never>;
            /** @description Present with `format=input`, in place of the parts: what a virtual model would read for them. On the `text` route, `text` (the graph, then the log) and `log_dropped` (how many log items were left out to fit, null without the log). On the `chat` route, `messages` (the `<premises>` block as one developer message, then the log as messages) and `frame` (the lines added to the system message). */
            input?: Record<string, never>;
            /** @description One line: whether the goals are open, and how many premises are verified. */
            summary?: string;
        };
        /**
         * ForkedState
         * @description The new state, and how many log items were copied into it.
         */
        ForkedState: components["schemas"]["State"] & {
            /** @description How many log items the copy holds. */
            copied?: number;
        };
        /**
         * StateList
         * @description A page of states.
         */
        StateList: {
            /**
             * @description Always `list`.
             * @constant
             */
            object?: "list";
            /** @description The states on this page. */
            data?: components["schemas"]["State"][];
            /** @description The first id on this page, or null when it is empty. */
            first_id?: string | null;
            /** @description The last id on this page: pass it as `after` for the next page. */
            last_id?: string | null;
            /** @description Whether there is another page. */
            has_more?: boolean;
        };
        /**
         * StateClosed
         * @description A closed state.
         */
        StateClosed: {
            /** @description The state's id. */
            id?: string;
            /**
             * @description Always `state.deleted`.
             * @constant
             */
            object?: "state.deleted";
            /**
             * @description Always true.
             * @constant
             */
            deleted?: true;
        };
        /**
         * StateHistory
         * @description A page of a state's history, and its premises in force now.
         */
        StateHistory: {
            /**
             * @description Always `list`.
             * @constant
             */
            object?: "list";
            /** @description The log items on this page, each with its `id` (what a fork's `at` and the synopsis' `since` take) and its `type`. */
            data?: Record<string, never>[];
            /** @description The first id on this page, or null when it is empty. */
            first_id?: string | null;
            /** @description The last id on this page: pass it as `after` for the next page. */
            last_id?: string | null;
            /** @description Whether there is another page. */
            has_more?: boolean;
            /** @description Every premise in force now, each key's latest reading, with its effective `status` (`stated`, `verified`, `assumed`, `unresolved` or `invalidated`, or `expired`: verified, but its `ttl_seconds` has passed since, with `verified_at` and `verified_until`); when something it depends on is invalidated, also the status the agent set (`asserted_status`) and the first item to blame (`because`). */
            premises?: Record<string, never>[];
        };
        /**
         * StateSynopsis
         * @description What to do next in a state.
         */
        StateSynopsis: {
            /** @description The state's id. */
            id?: string;
            /** @description The first goal premise not yet achieved whose goal premises under it all are, or null when there is none. */
            next?: unknown;
            /** @description What blocks `next`, each with its action (test, decide, ask, expand or reopen), ordered by path weight. */
            frontier?: Record<string, never>[];
            /** @description The log items written after `since`; null without it. */
            changed?: Record<string, never>[] | null;
            /** @description The support tree under each goal premise. A goal set invalidated is shown, and nothing under it is offered as work. */
            outline?: unknown;
            /** @description `next`, `frontier` and `changed` as text, in under 1,500 characters. */
            text?: string;
        };
        /**
         * ShareStateRequest
         * @description Exactly who the state is shared with, to read and write it.
         */
        ShareStateRequest: {
            /** @description Usernames or emails of existing accounts, and `*` for every account. The complete list: anyone left out loses access, and `[]` stops sharing. */
            shared_with: string[];
        };
        /**
         * PublishStateRequest
         * @description Whether every account can read the state.
         */
        PublishStateRequest: {
            /** @description true to let every account read it; false to withdraw it. */
            published: boolean;
        };
        /**
         * PremiseItem
         * @description A premise: a node of the state's proof, under at most one parent.
         */
        PremiseItem: {
            /**
             * @description Left out: a premise, unless the item has `content` and no `key` (a message).
             * @constant
             */
            type?: "premise";
            /** @description The premise key: plain text, 1 to 120 characters, unique in the state. */
            key: string;
            /** @description Its value: any JSON. */
            value: unknown;
            /** @description What it means, in plain words. */
            description?: string;
            /**
             * @description What it is: `goal` (what is wanted), `condition` (the default: what must hold), `fact` (stated by an authority: verified by being written) or `test` (a check whose result settles it).
             * @enum {string}
             */
            kind?: "goal" | "condition" | "fact" | "test";
            /** @description A test only: the keys of the premises it checks. They never count for its truth; a change to one of them reopens the test until it is run again. */
            reads?: string[];
            /** @description What it was written from, by reference, as a read returns it: `{id, type}` for an item of the log (nothing is copied) and `{type: "note", text}` for free text. An id that is not in the log is a 404. */
            context?: ({
                /** @description The id of an item of the log: a message, a tool result, an option, a set of choices or a decision. */
                id: string;
                /**
                 * @description What it is, as a read returns it; the server fills it in. `said` marks an authority's words, as `said` does.
                 * @enum {string}
                 */
                type?: "message" | "said" | "tool_result" | "option" | "choices" | "decision";
                /** @description As a read returns it; not needed. */
                why_id?: string;
            } | {
                /** @constant */
                type: "note";
                /** @description A paraphrase or a remark, as free text. */
                text: string;
            } | string)[];
            /**
             * @description goal or test; left out, a fact. The older name of `kind`.
             * @enum {string}
             */
            role?: "goal" | "test";
            /**
             * @description Who set it: authority (older name: human), agent, tool or web. The older name of `kind` with `role`.
             * @enum {string}
             */
            origin?: "human" | "agent" | "tool" | "web" | "authority";
            /** @description Free text it was written from (a paraphrase or a remark), kept in its `context` as `{"type": "note", "text"}`. Ids go in `context`. */
            note?: string;
            /** @description Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name. */
            author?: string;
            /**
             * @description Its status: `verified`, `refuted` or `open`. On a test it is the result of a run, and needs nothing else. On any other premise it is an authority's verdict, and needs `said`. (The older words still work.)
             * @enum {string}
             */
            status?: "stated" | "verified" | "assumed" | "unresolved" | "invalidated" | "chosen" | "pruned" | "retracted" | "refuted" | "open";
            /** @description Its parent's key: this premise is a sub-goal of it (the parent needs all its AND children). A premise has one parent. */
            and?: string;
            /** @description Its parent's key: this premise is a candidate for it (one proved candidate settles it). A premise has one parent. */
            or?: string;
            /** @description The inputs it reads: keys, each plain or weighted. A test reads them to check them, whatever they are. For any other premise a premise named here is needed too, as one more AND operand of what it needs (see `needs`); decisions and choices are only read. */
            on?: (string | {
                /** @description An input: a premise key, or a decision, choices or option id of this state. */
                key: string;
                /** @description The input's weight, 0 to 1. */
                p?: number;
                /** @description The id of the decision item that set `p`. */
                decision?: string;
                /** @description Why the edge holds. */
                why?: string;
            })[];
            /** @description What it needs: one AND/OR expression over premises of this state, its children or any other (a shared fact). It is proved when the expression is, refuted when it is, whether or not its refinement is marked complete. A fact (stated by an authority) takes none. Every child placed under it must be named. */
            needs?: Record<string, never> | string;
            /** @description What it waits on: authority (older name: human), environment, a test's key, or none. */
            await?: string;
            /** @description An authority's words, stored once as a message and linked, or the id (`msg_...`) of a message of theirs already in the log, which is referenced and not stored again. An id that is not in the log is a 404. */
            said?: string;
            /** @description The writer, which a task names: the older name of `author`. */
            as?: string;
            /** @description The weight of the edge from its parent: under an `and` parent its importance, under an `or` parent its probability (an or parent's children's `p` sum to 1; the reply's `warnings` says when they do not). */
            p?: number;
            /** @description The id of the decision item that set `p`. */
            decision?: string;
            /** @description Why the edge holds. */
            why?: string;
            /** @description The resources working on it touches (a repo, a file): two that share one are not worked in parallel. null clears it. */
            touches?: string[] | null;
            /** @description The sources it was read from, each a URI and the version last seen, one per URI. When a version report (`POST /v1/sources/report`) names one of these URIs at another version, the premise is open again. Replaces the list; null clears it. */
            refs?: {
                /** @description The source: a URI (`file://ada-mbp/Users/ada/deck/notes.md`, `gmail://thread/18c`, `git+https://github.com/org/repo`). Its identity: exactly as written. */
                uri: string;
                /** @description The version last seen: opaque text (a hash, a commit, a revision id). */
                version: string;
            }[] | null;
            /** @description How long a verification of it holds, in seconds (1 to 366 days). Once that long has passed since it was last verified, it reads as `expired` and counts as not verified until it is verified again; each verification restarts the clock. A read shows `verified_at` and `verified_until`. null: never expires (the default). */
            ttl_seconds?: number | null;
        };
        /**
         * MessageItem
         * @description A message: a user's words or an agent's note, linked to the premises it is about.
         */
        MessageItem: {
            /**
             * @description Always `message`.
             * @constant
             */
            type: "message";
            /**
             * @description user: a user's words; assistant: an agent's note.
             * @default user
             * @enum {string}
             */
            role?: "user" | "assistant";
            /** @description The message: text, or a list of text parts. */
            content: string | {
                /**
                 * @description The part's type: `input_text`, `output_text` or `text`.
                 * @enum {string}
                 */
                type: "input_text" | "output_text" | "text";
                /** @description The part's text. */
                text: string;
            }[];
            /** @description The premise keys it is about; it is shown with them. */
            about?: string | string[];
            /** @description The writer, which a task names: the older name of `author`. */
            as?: string;
            /** @description Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name. */
            author?: string;
        };
        /**
         * DecisionItem
         * @description A decision the client made, written back to the state.
         */
        DecisionItem: {
            /**
             * @description Always `decision`.
             * @constant
             */
            type: "decision";
            /** @description What was decided. */
            question: string;
            /** @description The options it chose among. */
            options: string[];
            /** @description The option chosen: one of `options`. */
            chosen?: string;
            /** @description Each option's probability. */
            p?: {
                [key: string]: number;
            };
            /** @description What it rests on: premise keys, decision, choices and option ids of this state. When one is invalidated, it is too. */
            depends_on?: string[];
            /** @description Why, in plain words. */
            why?: string;
            /** @description What decided it, e.g. the model string sent to /v1/decisions. */
            model?: string;
            /** @description True for a decision that is the client's own bookkeeping, such as a yes or no check it asks of itself. It stays in the log, and a virtual model that reads the log is never shown it. Left out, the decision is shown. */
            gate?: boolean;
            /** @description The writer, which a task names: the older name of `author`. */
            as?: string;
            /** @description Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name. */
            author?: string;
        };
        /**
         * ChoicesItem
         * @description Options the client was given, written back to the state.
         */
        ChoicesItem: {
            /**
             * @description Always `choices`.
             * @constant
             */
            type: "choices";
            /** @description The question the options answer. */
            question?: string;
            /** @description The options, each `{name, description}` or text. Each gets an id a premise's `on` or a decision's `depends_on` may name. */
            options: (string | {
                /** @description The option itself. */
                name: string;
                /** @description What choosing it means. */
                description?: string;
            })[];
            /** @description The premise keys the options are for. */
            about?: string | string[];
            /** @description What it rests on: premise keys, decision, choices and option ids of this state. When one is invalidated, it is too. */
            depends_on?: string[];
            /** @description What proposed them, e.g. the model string sent to /v1/choices. */
            model?: string;
            /** @description The writer, which a task names: the older name of `author`. */
            as?: string;
            /** @description Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name. */
            author?: string;
        };
        /**
         * ItemBatch
         * @description Several items, written in order and all or none: a later item may name an earlier one.
         */
        ItemBatch: {
            /** @description The items, 1 to 20. */
            items: (components["schemas"]["PremiseItem"] | components["schemas"]["MessageItem"] | components["schemas"]["DecisionItem"] | components["schemas"]["ChoicesItem"])[];
        };
        /**
         * AddItemsRequest
         * @description One item, or several as `{"items": [...]}`.
         */
        AddItemsRequest: components["schemas"]["PremiseItem"] | components["schemas"]["MessageItem"] | components["schemas"]["DecisionItem"] | components["schemas"]["ChoicesItem"] | components["schemas"]["ItemBatch"];
        /**
         * EditItemRequest
         * @description The premise's fields to change: a field left out is unchanged.
         */
        EditItemRequest: {
            /** @description A new value: any JSON. A goal's new value sets its refinement back to incomplete. */
            value?: unknown;
            /** @description A new key: renames it; its edges, tasks and messages follow. */
            to?: string;
            /** @description A new key, as `to` says it: renames it. */
            key?: string;
            /**
             * @description What it is: `goal` (what is wanted), `condition` (the default: what must hold), `fact` (stated by an authority: verified by being written) or `test` (a check whose result settles it).
             * @enum {string}
             */
            kind?: "goal" | "condition" | "fact" | "test";
            /** @description Replaces the premises a test checks. */
            reads?: string[];
            /** @description What it was written from, by reference, as a read returns it: `{id, type}` for an item of the log (nothing is copied) and `{type: "note", text}` for free text. An id that is not in the log is a 404. */
            context?: ({
                /** @description The id of an item of the log: a message, a tool result, an option, a set of choices or a decision. */
                id: string;
                /**
                 * @description What it is, as a read returns it; the server fills it in. `said` marks an authority's words, as `said` does.
                 * @enum {string}
                 */
                type?: "message" | "said" | "tool_result" | "option" | "choices" | "decision";
                /** @description As a read returns it; not needed. */
                why_id?: string;
            } | {
                /** @constant */
                type: "note";
                /** @description A paraphrase or a remark, as free text. */
                text: string;
            } | string)[];
            /** @description Whether its refinement is complete, as a flag: true, false, or null to clear it. */
            complete?: boolean | null;
            /**
             * @description Its status: `verified`, `refuted` or `open`. On a test it is the result of a run, and needs nothing else. On any other premise it is an authority's verdict, and needs `said`. (The older words still work.)
             * @enum {string}
             */
            status?: "stated" | "verified" | "assumed" | "unresolved" | "invalidated" | "chosen" | "pruned" | "retracted" | "refuted" | "open";
            /** @description A new description. */
            description?: string;
            /** @description What it waits on: authority (older name: human), environment, a test's key, or none. */
            await?: string;
            /** @description A test's run: what it showed, a message linked to the test. */
            evidence?: string;
            /** @description With a test's status: the candidate it ran on. */
            tested?: string;
            /** @description Replaces its inputs. */
            on?: (string | {
                /** @description An input: a premise key, or a decision, choices or option id of this state. */
                key: string;
                /** @description The input's weight, 0 to 1. */
                p?: number;
                /** @description The id of the decision item that set `p`. */
                decision?: string;
                /** @description Why the edge holds. */
                why?: string;
            })[];
            /** @description Replaces what it needs: the whole expression. Every child placed under it must be named. */
            needs?: Record<string, never> | string;
            /**
             * @description Whether its children are enough, as you judge it: a stored flag that never changes a status.
             * @enum {string|null}
             */
            refinement?: "complete" | "incomplete" | null;
            /**
             * @description Which path set the refinement: choices, when it wrote an OR's candidates. Left out, you set it. "refine" is refused: refine was removed.
             * @enum {string}
             */
            refined_by?: "choices";
            /** @description An authority's words, stored once as a message and linked, or the id (`msg_...`) of a message of theirs already in the log, which is referenced and not stored again. An id that is not in the log is a 404. */
            said?: string;
            /** @description The writer, which a task names: the older name of `author`. */
            as?: string;
            /**
             * @description Switches every child of this premise to that operator at once, and clears its `needs`.
             * @enum {string}
             */
            op?: "and" | "or";
            /** @description A parent's key: moves this premise there, off the parent it had, as a sub-goal. */
            and?: string;
            /** @description A parent's key: moves this premise there, off the parent it had, as a candidate. */
            or?: string;
            /** @description A new weight for the edge from its parent (the one `and` / `or` names, or the one it has). */
            p?: number;
            /** @description The id of the decision item that set `p`. */
            decision?: string;
            /** @description Why the edge holds. */
            why?: string;
            /**
             * @description goal or test; null makes it a fact.
             * @enum {string|null}
             */
            role?: "goal" | "test" | null;
            /**
             * @description Who set it: authority (older name: human), agent, tool or web; null clears it.
             * @enum {string|null}
             */
            origin?: "human" | "agent" | "tool" | "web" | "authority" | null;
            /** @description Free text it was written from (a paraphrase or a remark), kept in its `context` as `{"type": "note", "text"}`. Ids go in `context`. */
            note?: string;
            /** @description Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name. */
            author?: string;
            /** @description The resources working on it touches (a repo, a file): two that share one are not worked in parallel. null clears it. */
            touches?: string[] | null;
            /** @description The sources it was read from, each a URI and the version last seen, one per URI. When a version report (`POST /v1/sources/report`) names one of these URIs at another version, the premise is open again. Replaces the list; null clears it. */
            refs?: {
                /** @description The source: a URI (`file://ada-mbp/Users/ada/deck/notes.md`, `gmail://thread/18c`, `git+https://github.com/org/repo`). Its identity: exactly as written. */
                uri: string;
                /** @description The version last seen: opaque text (a hash, a commit, a revision id). */
                version: string;
            }[] | null;
            /** @description How long a verification of it holds, in seconds (1 to 366 days); null clears it (never expires). */
            ttl_seconds?: number | null;
        };
        /**
         * TaskRequest
         * @description The premise whose branch an agent takes, who takes it, for how long, and what it was asked to do with what.
         */
        TaskRequest: {
            /** @description The premise whose branch is tasked. */
            key: string;
            /** @description Who holds the task: 1 to 100 characters. `agent` is its older name. */
            author?: string;
            /** @description The older name of `author`. */
            agent?: string;
            /** @description How long the task holds, in seconds (default 1800). */
            ttl_seconds?: number;
            /** @description What the agent was asked to do: the prompt it was given. */
            prompt?: string;
            /** @description The virtual models it may call, each whole (`@owner~face:maestro-1/<decoder>`) or any part of one: `@owner`, `@owner~face`, `@owner~face:maestro-1`, `maestro-1/<decoder>`, `<decoder>`, `@owner/<decoder>`, `@owner~face/<decoder>`. */
            models?: string[];
            /** @description The cookbooks it reads. */
            cookbooks?: string[];
            /** @description Rules for using those models and cookbooks. */
            rules?: string;
        };
        /**
         * ReleaseRequest
         * @description The premise whose tasks to release.
         */
        ReleaseRequest: {
            /** @description The premise whose tasks are released. */
            key: string;
            /** @description Release only the tasks this author holds. `agent` is its older name. */
            author?: string;
            /** @description The older name of `author`. */
            agent?: string;
        };
        /**
         * ReleaseAllRequest
         * @description The agent whose tasks to release.
         */
        ReleaseAllRequest: {
            /** @description Whose tasks are released (default: the X-Headwaters-Agent header). `agent` is its older name. */
            author?: string;
            /** @description The older name of `author`: whose tasks are released (default: the X-Headwaters-Agent header). */
            agent?: string;
        };
        /**
         * StateReply
         * @description What a write did: its result, the state's last line, and what it changed.
         */
        StateReply: {
            /**
             * @description Always `state.reply`.
             * @constant
             */
            object?: "state.reply";
            /** @description What the write did, in a sentence. */
            result?: string;
            /** @description The premise written, as it reads now: `key`, `value`, `kind`, `status` (verified, refuted, open, or expired: verified once, but its `ttl_seconds` has passed since), `needs`, a test's `reads`, `complete`, `was` (its value before, when the write changed it), `reopened` (what the write reopened) and `context` (what this write references, as a read returns it). On add when one premise was written, and on edit. */
            reading?: Record<string, never>;
            /** @description On add: the reading of each premise written, in order. */
            readings?: Record<string, never>[];
            /** @description The state's last line after the write: verified, refuted or open, the weakest link and what would verify it. */
            summary?: string[];
            /** @description `result` and `summary` as one text. */
            text?: string;
            /** @description After the write: the premises due a head-to-head challenge, each `{signal, key, detail}`, `signal` `rewritten` (its text changed since it was last compared) or `undiscriminated` (an `or` premise settled without a test that reads two of its candidates), most urgent first. The first is also the last line of `summary` and of the `text` read. Information only, never a refusal. */
            challenges?: Record<string, never>[];
            /** @description On add: each item written, in order: a premise as its `reading`, a record with its `author`. */
            items?: Record<string, never>[];
            /** @description Every status the write moved, each `{type, key | id, from, to, because}` (`type` premise or decision): an invalidated premise invalidates what rests on it, and setting it valid again restores them. */
            status_changes?: Record<string, never>[];
            /** @description What the write reopened: the premise keys that fell from proved to open because of it (a test whose `reads` premise changed, and what rests on it through `needs`), then the ids of the decisions that rested on a premise it changed. Empty when nothing. */
            reopened?: string[];
            /** @description Present when an `or` premise's children's `p` do not sum to 1. Never a refusal. */
            warnings?: string[];
            /** @description On task: the task, with its agent, expiry, and the `prompt`, `models`, `cookbooks` and `rules` it was given. */
            task?: Record<string, never>;
            /** @description On release: the tasks released. */
            released?: string[];
            /** @description On a refusal (with its 4xx status): why. */
            error?: string;
        };
        /**
         * StateItems
         * @description The state's items: as text in the `format` asked for, or with `format=json` every item with its fields.
         */
        StateItems: {
            /** @description `state.items` for a text format, `list` for json. */
            object?: string;
            /** @description The format of `text`. */
            format?: string;
            /** @description The items in that format. */
            text?: string;
            /** @description With `format=json`: every item with its fields: the premises in outline order, then decisions and choices, then messages. */
            data?: Record<string, never>[];
            /** @description With `format=json`: the state's last line. */
            summary?: string[];
            /** @description With `format=json`: the premises due a head-to-head challenge, each `{signal, key, detail}`, `signal` `rewritten` (its text changed since it was last compared) or `undiscriminated` (an `or` premise settled without a test that reads two of its candidates), most urgent first. The first is the last line of the `text` read. Information only, never a refusal. */
            challenges?: Record<string, never>[];
            /** @description With `format=json` and `query`: each match's `key` and `score`, best first. */
            matches?: Record<string, never>[];
        };
        /** @description A causal state the model reads, and the call's reply is written into that state's log. Name at least one part to send: `graph`, `log`, `query`, `keys` or `synopsis`. The caller's own input is never cut; the parts after it must fit or the call is refused with a 413. */
        CausalStateInput: {
            /** @description The id of one of your states. */
            id: string;
            /** @description Every premise in force. */
            graph?: boolean;
            /** @description The history, newest first, the oldest left out to fit. */
            log?: boolean;
            /** @description The premises that best match this text. */
            query?: string;
            /** @description Premise keys: each one's branch. */
            keys?: string[];
            /** @description The state's synopsis. */
            synopsis?: boolean;
        };
        /**
         * AvatarUpload
         * @description The picture to upload, as multipart form data.
         */
        AvatarUpload: {
            /**
             * File
             * @description The picture: JPEG, PNG, WebP, GIF or BMP, up to 12 MB.
             */
            file: string;
        };
        /**
         * SourceFileUpload
         * @description The file to upload, as multipart form data.
         */
        SourceFileUpload: {
            /**
             * File
             * @description The file to upload, of the `type` named.
             */
            file: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    root__get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    health_health_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    login_with_email_auth_login_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_LoginResponse_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    register_with_email_auth_register_email_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterEmailRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_RegisterResponse_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    refresh_token_auth_refresh_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. */
                authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_LoginResponse_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_me_auth_me_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>` from sign-in, or `Bearer <API key>`. */
                authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_MeResponse_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_me_auth_me_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. */
                authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_MeResponse_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    change_password_auth_change_password_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. */
                authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePasswordRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_Dict_str__str__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    forgot_password_auth_forgot_password_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ForgotPasswordRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_Dict_str__str__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_password_auth_reset_password_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetPasswordRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StandardResponse_Dict_str__str__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_request_v1_connections_requests__request_id__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The connection request's id, from the address the app sent the user to. */
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_request_by_user_code_v1_connections_requests_get: {
        parameters: {
            query: {
                /** @description The code the app showed the user, e.g. `ABCD-EFGH`. */
                user_code: string;
            };
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    approve_request_v1_connections_requests__request_id__approve_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The connection request's id, from the address the app sent the user to. */
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    deny_request_v1_connections_requests__request_id__deny_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The connection request's id, from the address the app sent the user to. */
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_connections_v1_connections_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revoke_connection_v1_connections__connection_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The connection's id, from `GET /v1/connections`. */
                connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_account_state_v1_account_state_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountStateResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_user_preferences_v1_user_preferences_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserPreferencesResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_user_preferences_v1_user_preferences_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserPreferencesPatchRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserPreferencesResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_close_own_account_v1_account_close_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountClosePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    close_own_account_v1_account_delete: {
        parameters: {
            query: {
                /** @description Your username, to confirm the close. */
                confirm: string;
                /** @description Cancel a subscription that would renew, as part of the close. Without it, such a subscription is a 409. */
                cancel_subscription?: boolean;
            };
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountCloseResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_api_keys_v1_auth_api_keys_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["APIKeyListResponse"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_api_key_v1_auth_api_keys_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAPIKeyRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateAPIKeyResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revoke_api_key_v1_auth_api_keys__key_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The API key's id. */
                key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_api_key_v1_auth_api_keys__key_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The API key's id. */
                key_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAPIKeyRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_faces_v1_faces_get: {
        parameters: {
            query?: {
                /** @description Filter to faces that have ALL of these tags (repeat for AND). Tag values are lowercased before match. */
                tag?: string[] | null;
                /** @description Filter to faces that are members of ANY of these groups (repeatable for OR / union semantics). Combines with ?tag= as: (tag1 AND tag2) ∩ (group1 OR group2). */
                group_id?: string[] | null;
                /** @description Extra fields to include on each face. Repeatable or comma-separated: 'tags', 'groups', 'profile', 'sharing', 'avatar', 'owner_follow', 'owner_avatar'. 'avatar' populates `avatar_status` and `avatar_uploaded` (`avatar_status` is one of 'none', 'current' or 'stale'), so a client can show a refresh control without a request per face. 'sharing' populates `shared_with`, which is otherwise present but always empty on this route: it is the only way to see who a face is shared with in a listing. 'owner_follow' populates `owner_followed` (whether YOU follow each row's owner), so a wall of badges can style a Follow button per creator without fetching your whole following list first. Null on your own faces. 'owner_avatar' populates `owner_avatar`: whether the row's owner's `me` face has a REAL picture rather than the placeholder, so a badge fetches /v1/faces/{owned_by}:me/avatar only for the creators who have one and draws the placeholder locally for the rest. Unknown values are silently ignored. The face description is always included; tags, groups, and the compiled-profile fields (component_counts, compile_tokens_synced, last_synced_at) are populated only when requested here, and returned as null otherwise. */
                include?: string[] | null;
                /** @description Maximum faces to return. Pair with `cursor` to page. */
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. Omit for the first page; keep going while `next_cursor` is present. */
                cursor?: string | null;
                /** @description Text search over alias, name and description. Matches a substring anywhere, not a prefix, and is case-insensitive. */
                q?: string | null;
                /** @description A task or question, in plain words. Ranks the faces by how well their `specialty` and `description` (the face's "use me for" line) fit it, best first, and gives each a `fit` from 0 to 1. It ranks and never filters, so every face that the other parameters let through comes back. Implies `sort=fit`; `order=asc` reads worst fit first. */
                for?: string | null;
                /** @description `created` (the default), `alias`, `relevance` (needs `q`), `usage` or `fit` (needs `for`, which sets it). Every ordering breaks ties on alias, then uid, so paging cannot skip or repeat a face. */
                sort?: string;
                /** @description Which way to read `sort`. Omit it for the field's own direction: `created` newest first, `usage` most used first, `relevance` best match first, `alias` A to Z. So `?sort=usage&order=asc` is least-used and `?sort=alias&order=desc` is Z to A. The tiebreak is never reversed. */
                order?: string | null;
                /** @description ISO-8601 timestamp. Return only faces whose `updated_at` is newer: created, renamed, published, locked, compiled, decompiled or re-avatared. Pass back the largest `updated_at` you hold to refetch only what moved. */
                since?: string | null;
                /** @description Also include faces published system-wide by other users. Each such item has published=true and a chat handle of <owned_by>:<alias>. Defaults to false: your own faces only. */
                include_published?: boolean;
                /** @description Also include faces other users have shared with you specifically, either by naming your account, or by putting the face on the roster of a workspace you actively belong to. Each such item carries `via` saying which of those applies (a face reachable both ways appears ONCE with both). Independent of include_published, which covers faces open to everyone. Defaults to false. */
                include_shared?: boolean;
                /** @description Allowlist: restrict published results to these owner usernames (repeatable). Mutually exclusive with not_from_users. */
                from_users?: string[] | null;
                /** @description Blocklist: exclude these owner usernames from published results (repeatable). Mutually exclusive with from_users. */
                not_from_users?: string[] | null;
                /** @description Filter to faces owned by these accounts (repeatable for OR / union, the same shape as ?group_id=). Case-insensitive. ANDs with every other filter: ?owner=head&q=history&sort=usage means what it reads as. An unknown username is an empty page, not a 404: a creator with nothing published and a creator who does not exist look the same from here (GET /v1/users/{username} tells them apart). NARROWS what you can already see and never widens it, so pair it with include_published=true to read someone else's wall. */
                owner?: string[] | null;
                /** @description Restrict to faces owned by accounts you follow. IMPLIES include_published=true, because the faces of people you follow are reachable only as published ones; without that it would always return an empty page, which is the sort of answer a client cannot tell from a mistake of its own. Combines with ?owner= as an intersection. Following nobody returns an empty page, never the whole corpus. */
                following?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_face_v1_faces_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateFaceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceObject"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_faces_stats_v1_faces_stats_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: components["schemas"]["ModelStatsEntry"];
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_supported_attributes_v1_faces_attributes_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    get_faces_count_v1_faces_count_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    diff_faces_v1_faces_diff_get: {
        parameters: {
            query: {
                /** @description Your faces to compare, by alias, comma-separated: at least two. */
                faces: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_face_v1_faces__face_id__get: {
        parameters: {
            query?: {
                /** @description The account that owns the face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates` and `/v1/faces/socrates?owner=head` are one request. Sending both and disagreeing is a 422. Without either, a bare alias means YOUR face of that name if you have one, and an alias is unique per owner, so `me` and any popular name collide across accounts. */
                owner?: string | null;
                /** @description Optional enrichment fields. Repeatable or comma-separated. Recognized values: 'tags', 'groups', 'profile'. NOT 'sharing': `shared_with` is always populated on this route and needs no flag; only the /faces listing requires one. Unknown values are silently ignored. The face description and its tags are always included; groups, and the compiled-profile fields (component_counts, compile_tokens_synced, last_synced_at) are populated only when requested here, and returned as null otherwise. */
                include?: string[] | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceObject"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_face_v1_faces__face_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_face_v1_faces__face_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateFaceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceObject"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_face_neighbors_v1_faces__face_id__neighbors_get: {
        parameters: {
            query?: {
                /** @description Number of neighbours (max 100) */
                k?: number;
                /** @description `own` (the default) searches your own faces. `published` searches the published corpus; use it with `owner` to name a query face you do not own. */
                scope?: string;
                /** @description The account that owns the QUERY face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates/neighbors` and `/v1/faces/socrates/neighbors?owner=head` are one request. Sending both and disagreeing is a 422. This scopes the QUERY face only; `scope` decides what is searched. The resolved owner comes back as `owned_by` on the response, so a bare alias can be checked. */
                owner?: string | null;
                /** @description Enrichment on each neighbour, same vocabulary as the list: 'profile', 'avatar', 'usage', 'owner_follow'. `name`, `specialty`, `description` and `owned_by` always come back, because a bare alias is not enough to draw or open a result. */
                include?: string[] | null;
                /** @description Search direction */
                direction?: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    replace_face_groups_v1_faces__face_id__groups_put: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceFaceGroupsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceGroupsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_face_corpus_v1_faces__face_id__corpus_delete: {
        parameters: {
            query?: {
                /** @description Delete only this medium (e.g. 'email', 'text message'). Omit to delete the whole corpus, every medium. */
                medium?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CorpusDeleteResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_face_shared_with_v1_faces__face_id__share_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShareFaceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShareFaceResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_face_published_v1_faces__face_id__publish_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishFaceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublishFaceResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_face_lock_v1_faces__face_id__lock_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LockFaceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LockFaceResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_face_avatar_v1_faces__face_id__avatar_get: {
        parameters: {
            query?: {
                /** @description A specific version. Omit for the current one. Only applies to the generated avatar. */
                v?: number | null;
                /** @description `png` (the default) or `svg`. */
                format?: string;
                /** @description The dot grid's size: sm=32, md=64, lg=128 dots across. */
                size?: string;
                /** @description Render width in pixels. Defaults to 9 per dot, which is what the halftone needs to reach its darkest tone. */
                width?: number | null;
                /** @description The account that owns the face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates` and `/v1/faces/socrates?owner=head` are one request. Sending both and disagreeing is a 422. Without either, a bare alias means YOUR face of that name if you have one, and an alias is unique per owner, so `me` and any popular name collide across accounts. */
                owner?: string | null;
                /** @description `uploaded` serves the owner's uploaded picture when there is one and falls back to the generated avatar when there is not. `organic` (default) always serves the generated one. The response says which you got, in X-Avatar-Source: `organic`, `uploaded`, or `default` when the face has no picture at all and the placeholder was served. */
                prefer?: string;
            };
            header?: {
                /** @description An `ETag` from an earlier response: a 304 with no body when the picture has not changed. */
                "If-None-Match"?: string | null;
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    save_face_avatar_v1_faces__face_id__avatar_post: {
        parameters: {
            query?: {
                /** @description Fix the seed to reproduce a particular avatar. */
                seed?: number | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceAvatarSaveResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_face_avatar_v1_faces__face_id__avatar_upload_put: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["AvatarUpload"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceAvatarUploadResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_face_avatar_v1_faces__face_id__avatar_upload_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["AvatarUpload"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceAvatarUploadResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_face_avatar_upload_v1_faces__face_id__avatar_upload_delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_face_avatars_v1_faces__face_id__avatars_get: {
        parameters: {
            query?: {
                /** @description The account that owns the face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates` and `/v1/faces/socrates?owner=head` are one request. Sending both and disagreeing is a 422. Without either, a bare alias means YOUR face of that name if you have one, and an alias is unique per owner, so `me` and any popular name collide across accounts. */
                owner?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FaceAvatarListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_face_source_file_v1_faces__face_id__upload_post: {
        parameters: {
            query?: {
                /** @description What the file is: document, thread, thread_json or email_jsonl. Each line of an email_jsonl file is a JSON object with author ("self" if the face wrote it, else "other"), sender, date (ISO-8601) and the message text in plaintextBody (or htmlBody or snippet; body and text are accepted for plaintextBody), plus optional kind (the medium, e.g. "email"), subject, toRecipients, ccRecipients, id and prior_message. Any other field is refused, and an invalid line's error lists everything wrong with it. */
                type?: string;
                /** @description `type=document` only: `first-person` when the face wrote it, `third-person` (the default) when it is about the face. */
                perspective?: string;
                /** @description `type=thread` only: which speaker in the transcript is the face; everyone else is the other side of the conversation. */
                face_speaker?: string | null;
                /** @description Corpus uploads: messages per thread. */
                per_thread?: number;
                /** @description Corpus uploads: all or nothing (a 422 on any invalid message) instead of the default, which skips invalid messages and reports them. */
                strict?: boolean;
                /** @description `type=document` only: what the uploaded file is (email, essay, conversation and so on). */
                medium?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["SourceFileUpload"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadDocumentResult"] | components["schemas"]["UploadThreadResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_supported_models_v1_models_get: {
        parameters: {
            query?: {
                /** @description Only models of these kinds: one of `upstream` (the maestros), `chat`, `image`, `decision`, `compile`, or a comma-separated list of them (e.g. `upstream,chat`); `all` for every kind. Omitted: `upstream` and `chat`. */
                kind?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportedModelListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_media_v1_media_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MediumListResponse"];
                };
            };
        };
    };
    _chat_completions_route_v1_chat_completions_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    model: string;
                    causal_state?: components["schemas"]["CausalStateInput"];
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_compile_document_status_v1_compile_documents_status_get: {
        parameters: {
            query?: {
                /** @description Filter by face alias */
                alias?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileStatusResponse"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_compile_thread_status_v1_compile_threads_status_get: {
        parameters: {
            query?: {
                /** @description Filter by face alias */
                alias?: string | null;
                /** @description As on `GET /compile/threads`. */
                include_uploads?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileStatusResponse"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_compile_threads_v1_compile_threads_get: {
        parameters: {
            query?: {
                /** @description Filter by face alias */
                alias?: string | null;
                /** @description Also list the threads uploaded as a face's writing samples (its style material), which an unfiltered listing leaves out. Uploaded threads to compile are listed either way, and a listing filtered with `?alias=` already includes that face's uploads. */
                include_uploads?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadListItem"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_compile_thread_v1_compile_threads_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompileThreadStartRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    send_compile_message_v1_compile_threads__thread_id__messages_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompileThreadSendRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_compile_thread_messages_v1_compile_threads__thread_id__messages_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetThreadMessagesRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadGetResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    make_compile_thread_v1_compile_threads__thread_id__make_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CompileMakeRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadMakeResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pause_compile_thread_v1_compile_threads__thread_id__pause_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_compile_thread_v1_compile_threads__thread_id__reset_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_compile_thread_v1_compile_threads__thread_id__get: {
        parameters: {
            query?: {
                /** @description Return only compile status fields (lightweight polling) */
                status_only?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The thread, or with `status_only=true` only its compile status (`CompileStatusResponse`). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadGetResponse"] | components["schemas"]["CompileStatusResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_compile_thread_v1_compile_threads__thread_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_compile_thread_v1_compile_threads__thread_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The thread's id. */
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateThreadRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileThreadListItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_compile_documents_v1_compile_documents_get: {
        parameters: {
            query?: {
                /** @description Filter by face alias */
                alias?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileDocumentResponse"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_compile_document_v1_compile_documents_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompileDocumentSubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileDocumentResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_compile_document_v1_compile_documents__doc_id__get: {
        parameters: {
            query?: {
                /** @description Return only compile status fields (lightweight polling) */
                status_only?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The document, or with `status_only=true` only its compile status (`CompileStatusResponse`). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileDocumentResponse"] | components["schemas"]["CompileStatusResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_compile_document_v1_compile_documents__doc_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    edit_compile_document_v1_compile_documents__doc_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompileDocumentEditRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileDocumentResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pause_compile_document_v1_compile_documents__doc_id__pause_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_compile_document_v1_compile_documents__doc_id__reset_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    make_compile_document_v1_compile_documents__doc_id__make_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The document's id. */
                doc_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CompileMakeRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompileDocumentPrepareResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    compile_activity_v1_compile_activity_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_llm_costs_v1_billing_llm_costs_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LLMCostRow"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_balance_v1_billing_balance_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BalanceResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_usage_query_v1_billing_usage_get: {
        parameters: {
            query?: {
                /** @description Grouping dimension: api_key_id | face_id | face | llm_model | date */
                group_by?: string;
                /** @description Filter by API key UUID */
                api_key_id?: string | null;
                /** @description Filter by the face's alias, as recorded when the request was made */
                face?: string | null;
                /** @description Filter by face id */
                face_id?: string | null;
                /** @description Filter by model id, as `group_by=llm_model` reports it */
                llm_model?: string | null;
                /** @description Start date (ISO format, inclusive) */
                from_date?: string | null;
                /** @description End date (ISO format, inclusive) */
                to_date?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageQueryResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    topup_balance_v1_billing_topup_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopupRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopupResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_card_setup_session_v1_billing_card_setup_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CardSetupRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_payment_methods_v1_billing_payment_methods_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_default_payment_method_v1_billing_payment_methods__payment_method_id__default_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The saved card's id, from `GET /v1/billing/payment-methods`. */
                payment_method_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_payment_method_v1_billing_payment_methods__payment_method_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The saved card's id, from `GET /v1/billing/payment-methods`. */
                payment_method_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentMethodsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_subscription_status_v1_billing_subscription_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_rates_v1_rates_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    create_checkout_session_v1_billing_checkout_post: {
        parameters: {
            query: {
                /** @description Subscription plan to subscribe to: 'connect' or 'pro' */
                plan: string;
                /** @description Client source (e.g. 'cli'): passed to the page the user returns to after paying */
                source?: string | null;
            };
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    change_plan_v1_billing_subscription_plan_post: {
        parameters: {
            query: {
                /** @description The plan to switch to: 'connect' or 'pro' */
                plan: string;
            };
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlanChangeResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_invoices_v1_billing_invoices_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoiceItem"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    activate_account_v1_billing_activate_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    cancel_subscription_v1_billing_subscription_cancel_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CancelSubscriptionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reactivate_subscription_v1_billing_subscription_reactivate_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReactivateSubscriptionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    _messages_route_v1_messages_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    model: string;
                    causal_state?: components["schemas"]["CausalStateInput"];
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    _responses_route_v1_responses_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    model: string;
                    causal_state?: components["schemas"]["CausalStateInput"];
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_group_v1_groups_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateGroupRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Group"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_my_groups_v1_me_groups_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GroupListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_group_v1_groups__group_id__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Group"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_group_v1_groups__group_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_group_v1_groups__group_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateGroupRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Group"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_group_members_v1_groups__group_id__members_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GroupMembersResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_group_members_v1_groups__group_id__members_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddGroupMembersRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GroupMembersResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_group_member_v1_groups__group_id__members__face_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_group_tags_v1_groups__group_id__tags_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_group_tags_v1_groups__group_id__tags_put: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetTagsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_group_tags_v1_groups__group_id__tags_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetTagsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_group_tag_v1_groups__group_id__tags__tag__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The group's id. */
                group_id: string;
                /** @description URL-encoded tag value */
                tag: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_my_tags_v1_me_tags_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_tags_v1_faces__face_id__tags_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_tags_v1_faces__face_id__tags_put: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetTagsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_tags_v1_faces__face_id__tags_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetTagsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_tag_v1_faces__face_id__tags__tag__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
                /** @description URL-encoded tag value */
                tag: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    follow_account_v1_users__username__follow_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The account to follow. */
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FollowResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    unfollow_account_v1_users__username__follow_delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The account to unfollow. */
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FollowResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_following_v1_users__username__following_get: {
        parameters: {
            query?: {
                /** @description How many accounts per page. */
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. */
                cursor?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description Whose following list to read. */
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_followers_v1_users__username__followers_get: {
        parameters: {
            query?: {
                /** @description How many accounts per page. */
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. */
                cursor?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description Whose followers to read. */
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_account_v1_users__username__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The account to read. */
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserDetail"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_identities_v1_faces__face_id__identities_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face's alias (one of your own faces). */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_identity_v1_faces__face_id__identities_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face's alias (one of your own faces). */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddIdentityRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_identity_v1_faces__face_id__identities__kind___value__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face's alias (one of your own faces). */
                face_id: string;
                /** @description `name`, `email`, `phone` or `handle`. */
                kind: string;
                /** @description The value to take off, as it was set or as stored. */
                value: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resolve_identity_v1_identities_get: {
        parameters: {
            query: {
                /** @description A name, email, phone number or handle. */
                value: string;
                /** @description `name`, `email`, `phone` or `handle`; without it, every kind the value can be. */
                kind?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_things_v1_states__state_id__things_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id (`fs_...`). */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_version_v1_states__state_id__things__handle__versions_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id (`fs_...`). */
                state_id: string;
                /** @description The thing's handle, as premises name it, with or without the `#`: a letter, then letters, digits and `. _ -` (at most 64). */
                handle: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddVersionRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_location_v1_states__state_id__things__handle__locations_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id (`fs_...`). */
                state_id: string;
                /** @description The thing's handle, as premises name it, with or without the `#`: a letter, then letters, digits and `. _ -` (at most 64). */
                handle: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddLocationRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_location_v1_states__state_id__things__handle__locations__location_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id (`fs_...`). */
                state_id: string;
                /** @description The thing's handle, as premises name it, with or without the `#`: a letter, then letters, digits and `. _ -` (at most 64). */
                handle: string;
                /** @description The location's id (`loc_...`). */
                location_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_grants_v1_grants_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    put_grant_v1_grants_put: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrantRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_grant_v1_grants_delete: {
        parameters: {
            query: {
                /** @description The grant's prefix, exactly. */
                uri_prefix: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resolve_grant_v1_grants_resolve_get: {
        parameters: {
            query: {
                /** @description The source's URI. */
                uri: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    report_v1_sources_report_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_device_auth_v1_oauth_openai_device_start_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    poll_device_auth_v1_oauth_openai_device_poll_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DevicePollRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DevicePollResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    cancel_device_auth_v1_oauth_openai_device_cancel_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeviceCancelRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_connected_providers_v1_oauth_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConnectedProvider"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    disconnect_provider_v1_oauth__provider__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <session token>`: the token from sign-in. An API key is not accepted here. */
                authorization?: string | null;
            };
            path: {
                /** @description The linked provider, as `GET /v1/oauth` names it (e.g. `openai`). */
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_builds_v1_style_builds_get: {
        parameters: {
            query: {
                /** @description The face, by alias. */
                self_face: string;
                /** @description How many builds to return, newest first: 1 (the default) to 20. */
                limit?: number;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuildListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_build_v1_style_builds_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BuildRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuildJobResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_build_v1_style_builds__job_id__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The style build's `job_id`. */
                job_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuildStatusResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_style_versions_v1_style_versions__self_face__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face, by alias. */
                self_face: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VersionsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revert_style_version_v1_style_versions_revert_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The face, by alias. */
                    self_face: string;
                    /** @description The medium whose style to revert. Leave it out only when the face has a single style; null names a style built before media were recorded. */
                    medium?: string | null;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevertResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    purge_style_v1_style_faces__self_face__delete: {
        parameters: {
            query?: {
                /** @description Delete only this medium's style build and keep the face's others. Omit on a face with several only with `all=true`. */
                medium?: string | null;
                /** @description Delete EVERY style build this face has. Required when the face holds more than one and no `medium` is named. */
                all?: boolean;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face, by alias. */
                self_face: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PurgeResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_runs_v1_benchmark_runs_get: {
        parameters: {
            query?: {
                /** @description How many runs to return, 1 to 100. */
                limit?: number;
                /** @description Only the runs of this face, by alias. */
                self_face?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RunList"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_run_v1_benchmark_runs_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RunRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_run_v1_benchmark_runs__run_id__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RunStatus"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_results_v1_benchmark_runs__run_id__results_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_fidelity_v1_faces__face_id__fidelity_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The face: its alias for one of yours, or `<owner>:<alias>` for another account's. */
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FidelityStartRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    fidelity_turn_v1_fidelity__run_id__turns_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FidelityTurnRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    fidelity_choice_v1_fidelity__run_id__turns__n__choice_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
                /** @description The turn's number, from 1 to 10. */
                n: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FidelityChoiceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_fidelity_run_v1_fidelity__run_id__get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    save_fidelity_thread_v1_fidelity__run_id__save_thread_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The run's id. */
                run_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    decisions_v1_decisions_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpenAIDecisionsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpenAIDecisionsResponse"];
                };
            };
            /** @description No credit to bill, or the API key is over its budget. Nothing was charged. */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The face cannot answer yet: it has nothing compiled, it was compiled before the current version, or a formula leaves nothing from its faces. The message says which, and what to do. Nothing was charged. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Too many requests, or the plan's allowance is used up and paying past it is off. Nothing was charged. */
            429: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not available right now, for example while the face warms up, or a step failed. Asking again may work. If the decision model failed after the face had answered, the face's part is charged; nothing else is. */
            503: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    systemone_v1_systemone_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SystemOneResponse"];
                };
            };
            /** @description No credit to bill, or the API key is over its budget. Nothing was charged. */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The face cannot answer yet: it has nothing compiled, it was compiled before the current version, or a formula leaves nothing from its faces. The message says which, and what to do. Nothing was charged. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Too many requests, or the plan's allowance is used up and paying past it is off. Nothing was charged. */
            429: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not available right now, for example while the face warms up, or a step failed. Asking again may work. If the decision model failed after the face had answered, the face's part is charged; nothing else is. */
            503: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    choices_v1_choices_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChoicesRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description No credit to bill, or the API key is over its budget. Nothing was charged. */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The face cannot answer yet: it has nothing compiled, it was compiled before the current version, or a formula leaves nothing from its faces. The message says which, and what to do. Nothing was charged. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description Too many requests, or the plan's allowance is used up and paying past it is off. Nothing was charged. */
            429: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not available right now, for example while the face warms up, or a step failed. Asking again may work. Nothing was charged. */
            503: {
                headers: {
                    /** @description Seconds to wait before asking again, when it is known. */
                    "Retry-After"?: number;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    list_states_v1_states_get: {
        parameters: {
            query?: {
                /** @description How many states per page, 1 to 100. */
                limit?: number;
                /** @description Start after this state: the `last_id` of the page before. Any id not on your list is a 422. */
                after?: string | null;
                /** @description Words to search for, 1 to 200 characters and at most 10 words: every word must appear in the name or the description, in any case. States with every word in their name come first. */
                q?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateList"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_state_v1_states_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CreateStateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["State"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_state_v1_states__state_id__get: {
        parameters: {
            query?: {
                /** @description Every premise in force, once, each with its context. With no part named, this is the part read. */
                graph?: boolean;
                /** @description Every entry of the log, in time order, a page at a time (`after`, `limit`, `order`). */
                log?: boolean;
                /** @description Text, 1 to 2,000 characters: the 5 premises closest to it by meaning, and what relates to them. */
                query?: string | null;
                /** @description A premise key, repeatable up to 40 times: those premises, and what relates to them. */
                keys?: string[] | null;
                /** @description Each goal, the facts, and what can be worked on now. */
                synopsis?: boolean;
                /** @description A log item's id: read any graph part, or the log, as it stood after that entry. */
                at?: string | null;
                /** @description `json` (the default), or `input`: the exact text a virtual model would read for these parts. */
                format?: string;
                /** @description With `format=input`: `text` (the text routes: decisions, choices, systemone) or `chat` (the messages a chat call receives). */
                route?: string;
                /** @description With `log`: start after this entry's id. */
                after?: string | null;
                /** @description With `log`: log items per page, 1 to 100. */
                limit?: number;
                /** @description With `log`: `desc` (newest first, the default) or `asc`. */
                order?: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["State"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    close_state_v1_states__state_id__delete: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateClosed"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_state_v1_states__state_id__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateStateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["State"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    fork_state_v1_states__state_id__fork_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ForkStateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForkedState"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    state_history_v1_states__state_id__history_get: {
        parameters: {
            query?: {
                /** @description Start after this log item: the `last_id` of the page before. One not in the history is a 422. */
                after?: string | null;
                /** @description How many items per page, 1 to 100. */
                limit?: number;
                /** @description `desc` (newest first, the default) or `asc`. */
                order?: string;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateHistory"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    state_synopsis_v1_states__state_id__synopsis_get: {
        parameters: {
            query?: {
                /** @description A log item id: `changed` lists what was written after it. One not in the state is a 422. */
                since?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateSynopsis"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    share_state_v1_states__state_id__share_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShareStateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["State"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    publish_state_v1_states__state_id__publish_patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishStateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["State"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    state_events_v1_states__state_id__events_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_items_v1_states__state_id__items_get: {
        parameters: {
            query?: {
                /** @description One premise's key: read only it and its branch (or, with `up`, the path down to it). */
                key?: string | null;
                /** @description With `key`: how many levels of its branch to read, 0 to 50. Without it, all of them. */
                depth?: number | null;
                /** @description With `key`: read the path from its root down to it instead of its branch, then every message linked to it. */
                up?: boolean;
                /** @description Search text, 1 to 2,000 characters: read the premises that best match it by meaning, best first (within the branch when `key` is given). */
                query?: string | null;
                /** @description Also read alternatives that were pruned. */
                all?: boolean;
                /** @description `text` (the default): an outline for a person. `context`: the input state, as a model should read it. `json`: every item with its fields. `problog` or `dot`: the proof as a program or a graph. */
                format?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateItems"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_items_v1_states__state_id__items_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddItemsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_item_v1_states__state_id__items__key__delete: {
        parameters: {
            query?: {
                /** @description The older name of `author`. */
                as?: string | null;
                /** @description The writer: needed to delete inside a branch this writer tasked. `as` is its older name. */
                author?: string | null;
            };
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
                /** @description The premise's key, URL-encoded (a key may hold a `/`). */
                key: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    edit_item_v1_states__state_id__items__key__patch: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
                /** @description The premise's key, URL-encoded (a key may hold a `/`). */
                key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EditItemRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    task_v1_states__state_id__task_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TaskRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    release_v1_states__state_id__release_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReleaseRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    release_all_v1_states__state_id__release_all_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description `Bearer <API key>`, or `Bearer <session token>` from sign-in. */
                authorization?: string | null;
            };
            path: {
                /** @description The state's id. */
                state_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ReleaseAllRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateReply"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
}
