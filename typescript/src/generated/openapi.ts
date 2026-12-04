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
        /** Root */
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
        /** Health */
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
         * Login With Email
         * @description Login with email or username and password.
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
         * Register With Email
         * @description Register a new IAM account with email/password.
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
         * Refresh Token
         * @description Exchange a valid (non-expired) JWT for a fresh one with a new expiry.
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
         * Get Me
         * @description Return the authenticated user's profile (username, email, name). Accepts JWT or API key.
         */
        get: operations["get_me_auth_me_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update Me
         * @description Update the authenticated user's email. Requires current password. A username can't be changed.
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
         * Change Password
         * @description Change the authenticated user's password. Requires current password.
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
         * Forgot Password
         * @description Send a password-reset email. Always returns 200 to avoid email enumeration.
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
         * Reset Password
         * @description Reset password using a token from the forgot-password email.
         */
        post: operations["reset_password_auth_reset_password_post"];
        delete?: never;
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
         * Get Account State
         * @description Return all account state needed for frontend routing decisions in a single call.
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
         * Get User Preferences
         * @description Return user preferences (api_fallback, etc.).
         */
        get: operations["get_user_preferences_v1_user_preferences_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update User Preferences
         * @description Update user preferences.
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
         * Preview Close Own Account
         * @description What closing your account would destroy. Changes nothing.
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
         * Close Own Account
         * @description Close your account: destroy every face and all content, keep the ledger.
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
         * List Api Keys
         * @description List all API keys for the authenticated user.
         */
        get: operations["list_api_keys_v1_auth_api_keys_get"];
        put?: never;
        /**
         * Create Api Key
         * @description Create a new API key for programmatic access.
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
         * Revoke Api Key
         * @description Revoke an API key.
         */
        delete: operations["revoke_api_key_v1_auth_api_keys__key_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Api Key
         * @description Update an API key's metadata, budget, and access control allowlists.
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
         * List Faces
         * @description List all faces owned by the authenticated user.
         */
        get: operations["list_faces_v1_faces_get"];
        put?: never;
        /**
         * Create Face
         * @description Create a new face.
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
         * Get Faces Stats
         * @description Return compile quota + chat usage stats for all owned faces in one call.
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
         * List Supported Attributes
         * @description Every `basic_facts` key and field: what each holds, its format, and whether it is core.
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
         * Get Faces Count
         * @description Return the total number of synced faces in the system.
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
         * Diff Faces
         * @description Compare how similar several of your faces are to one another.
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
         * Get Face
         * @description Get a specific face by ID (username).
         */
        get: operations["get_face_v1_faces__face_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Face
         * @description Permanently delete a face and everything compiled from it.
         */
        delete: operations["delete_face_v1_faces__face_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Face
         * @description Update a face by ID (username).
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
         * Get Face Neighbors
         * @description Find faces most (or least) similar to a given face.
         *     Each `similarity` is rounded to one decimal place when either face is not yours.
         *     When it is, rows are ordered, and the top `k` chosen, on the rounded score, and
         *     rows with the same score are listed by owner and alias.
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
         * Replace Face Groups
         * @description Replace the face's group-membership list with the given group_ids.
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
         * Delete Face Corpus
         * @description Delete the corpus uploaded for a face.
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
         * Set Face Shared With
         * @description Share a face with specific accounts, or revoke that sharing.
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
         * Set Face Published
         * @description Publish or unpublish a face system-wide.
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
         * Set Face Lock
         * @description Lock or unlock a face.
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
         * Get Face Avatar
         * @description Fetch the face's avatar as an image: the bytes themselves, not base64.
         */
        get: operations["get_face_avatar_v1_faces__face_id__avatar_get"];
        put?: never;
        /**
         * Save Face Avatar
         * @description Generate a portrait of this face and keep it as the face's avatar.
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
         * Upload Face Avatar
         * @description Supply your own picture for this face, instead of a generated portrait.
         */
        put: operations["upload_face_avatar_v1_faces__face_id__avatar_upload_put"];
        /**
         * Upload Face Avatar
         * @description Supply your own picture for this face, instead of a generated portrait.
         */
        post: operations["upload_face_avatar_v1_faces__face_id__avatar_upload_put_post"];
        /**
         * Delete Face Avatar Upload
         * @description Remove the uploaded picture, so the face shows its generated avatar again.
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
         * List Face Avatars
         * @description Every stored version of this face's avatar, newest first (metadata only).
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
    "/v1/faces/{face_id}/transcribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Transcribe Face File
         * @description Transcribe an audio or video file using AssemblyAI with speaker diarization.
         *     Returns raw transcript text and speaker-labelled segments.
         *     Charged to the user's credit account (USD). Does NOT create any document or thread.
         *     The client should use the returned text to call POST /faces/{face_id}/upload.
         */
        post: operations["transcribe_face_file_v1_faces__face_id__transcribe_post"];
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
         * Upload Face Source File
         * @description Create a compile document or thread from an uploaded file.
         */
        post: operations["upload_face_source_file_v1_faces__face_id__upload_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/faces/{face_id}/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Face Source Url
         * @description Import a YouTube video as a compile document or thread.
         */
        post: operations["import_face_source_url_v1_faces__face_id__import_post"];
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
         * List Supported Models
         * @description Returns all supported underlying LLM models with pricing.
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
         * List Media
         * @description Every medium a client may declare (`medium` on a document, a thread or a request).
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
         * Chat Completions Route
         * @description Create a chat completion.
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
         * List Compile Document Status
         * @description The compile status of every compile document, one row each: what
         *     `GET /compile/documents/{id}?status_only=true` answers, for all of them.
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
         * List Compile Thread Status
         * @description The compile status of every compile thread, one row each: what
         *     `GET /compile/threads/{id}?status_only=true` answers, for all of them.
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
         * List Compile Threads
         * @description List all compile threads across all owned model IAMs.
         */
        get: operations["list_compile_threads_v1_compile_threads_get"];
        put?: never;
        /**
         * Start Compile Thread
         * @description Start a new compile thread for conversational training.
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
         * Send Compile Message
         * @description Send a user message to a compile thread and receive an assistant reply.
         */
        post: operations["send_compile_message_v1_compile_threads__thread_id__messages_post"];
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Set Compile Thread Messages
         * @description Replace all messages in a compile thread (e.g. after upload, before it compiles).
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
         * Make Compile Thread
         * @description Compile a thread into its face. Returns 202 at once, with `status: "queued"`.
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
         * Pause Compile Thread
         * @description Pause a running compilation. Progress is preserved. Resume with POST /make.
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
         * Reset Compile Thread
         * @description Reset compilation progress. Messages are preserved; call `/make` to recompile.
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
         * Get Compile Thread
         * @description Get a compile thread. Use ?status_only=true for lightweight polling.
         */
        get: operations["get_compile_thread_v1_compile_threads__thread_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Compile Thread
         * @description Delete a compile thread and remove what it contributed to the face.
         */
        delete: operations["delete_compile_thread_v1_compile_threads__thread_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Compile Thread
         * @description Update a compile thread: its label, the medium it is read as, or both.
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
         * List Compile Documents
         * @description List all compile documents across all owned model IAMs.
         */
        get: operations["list_compile_documents_v1_compile_documents_get"];
        put?: never;
        /**
         * Submit Compile Document
         * @description Submit a new document for a model. Token count is a preview; it is charged when it compiles.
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
         * Get Compile Document
         * @description Get a single compile document. Use ?status_only=true for lightweight polling.
         */
        get: operations["get_compile_document_v1_compile_documents__doc_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Compile Document
         * @description Delete a compile document and remove what it contributed to the face.
         */
        delete: operations["delete_compile_document_v1_compile_documents__doc_id__delete"];
        options?: never;
        head?: never;
        /**
         * Edit Compile Document
         * @description Edit a compile document (label, content, or perspective). Auto-versions on content change.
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
         * Pause Compile Document
         * @description Pause a running compilation. Progress is preserved. Resume with POST /make.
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
         * Reset Compile Document
         * @description Reset compilation progress. Content is preserved; call `/make` to recompile.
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
         * Make Compile Document
         * @description Compile a document into its face. Returns 202 at once, with `status: "queued"`.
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
         * Compile Activity
         * @description What is compiling on this account right now, grouped by face.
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
         * Get Llm Costs
         * @description Return every supported LLM with its base pricing and the authenticated
         *     user's all-time usage on that model in a single response.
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
         * Get Balance
         * @description Return the credit balance and frozen status for the authenticated user.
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
         * Get Usage Query
         * @description Return aggregated usage data grouped by a chosen dimension.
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
         * Topup Balance
         * @description Top up credit balance.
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
         * Create Card Setup Session
         * @description Create a Stripe Checkout session in 'setup' mode to collect and save a
         *     payment method without charging the user.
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
         * List Payment Methods
         * @description The saved cards (brand, last 4, expiry) and which one is the default: the card the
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
         * Set Default Payment Method
         * @description Make a saved card the default. The next renewal and every top-up that names no card
         *     charge it.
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
         * Remove Payment Method
         * @description Remove a saved card. Removing the default makes the newest other card the default.
         *     The last card cannot be removed while a paid subscription renews on it (409): add
         *     another card first, or cancel the subscription.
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
         * Get Subscription Status
         * @description Return the authenticated user's current subscription plan, status,
         *     IAM count vs plan limit, and renewal date.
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
         * Get Rates
         * @description Every price and limit a caller pays or runs into: the cause and compile rates, the markup
         *     on model spend, each plan's monthly price and allowances, and the input limits on chat and
         *     `/decisions`. Per-model token prices are in GET /v1/models.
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
         * Create Checkout Session
         * @description Create a Stripe Checkout session for a FIRST subscription: Connect ($17/month) or Pro
         *     ($49/month). Returns a checkout_url the client should redirect the user to.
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
         * Change Plan
         * @description Switch an existing subscription between Connect and Pro. The Stripe subscription's
         *     price is changed in place, prorated; the webhook it sends updates the plan, and so does
         *     this call, so the new allowances apply at once. Without a subscription, use checkout.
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
         * List Invoices
         * @description Return the authenticated user's Stripe invoice history.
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
         * Activate Account
         * @description Create a Stripe Checkout session for the initial $5 account activation purchase.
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
         * Cancel Subscription
         * @description Cancel the authenticated user's subscription at period end.
         *     The user retains paid plan access until current_period_end.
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
         * Reactivate Subscription
         * @description Reactivate a subscription that is pending cancellation.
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
         * Messages Route
         * @description Anthropic-native transparent proxy.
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
         * Responses Route
         * @description OpenAI Responses API transparent proxy.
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
        /** Create Group */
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
        /** List My Groups */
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
        /** Get Group */
        get: operations["get_group_v1_groups__group_id__get"];
        put?: never;
        post?: never;
        /** Delete Group */
        delete: operations["delete_group_v1_groups__group_id__delete"];
        options?: never;
        head?: never;
        /** Update Group */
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
        /** List Group Members */
        get: operations["list_group_members_v1_groups__group_id__members_get"];
        put?: never;
        /** Add Group Members */
        post: operations["add_group_members_v1_groups__group_id__members_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/groups/{group_id}/members/{iam_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove Group Member */
        delete: operations["remove_group_member_v1_groups__group_id__members__iam_id__delete"];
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
        /** List Group Tags */
        get: operations["list_group_tags_v1_groups__group_id__tags_get"];
        /** Set Group Tags */
        put: operations["set_group_tags_v1_groups__group_id__tags_put"];
        /** Add Group Tags */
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
        /** Remove Group Tag */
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
         * List My Tags
         * @description Union of all tags across faces owned by the caller, sorted and deduped.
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
    "/v1/iam/{iam_id}/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Tags */
        get: operations["list_tags_v1_iam__iam_id__tags_get"];
        /**
         * Set Tags
         * @description Replace all tags on the IAM with the given list.
         */
        put: operations["set_tags_v1_iam__iam_id__tags_put"];
        /**
         * Add Tags
         * @description Add one or more tags (idempotent). Enforces the overall max after merge.
         */
        post: operations["add_tags_v1_iam__iam_id__tags_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/iam/{iam_id}/tags/{tag}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove Tag */
        delete: operations["remove_tag_v1_iam__iam_id__tags__tag__delete"];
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
         * Follow Account
         * @description Follow an account. Idempotent: following twice is a success, not a 409.
         */
        post: operations["follow_account_v1_users__username__follow_post"];
        /**
         * Unfollow Account
         * @description Unfollow an account. Idempotent: unfollowing someone you do not follow
         *     is a success, so a client that lost track of state can always converge.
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
         * List Following
         * @description The accounts this one follows, paged by username.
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
         * List Followers
         * @description The accounts following this one, paged by username.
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
         * Get Account
         * @description One account, enough to title a creator's wall.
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
         * Start Device Auth
         * @description Begin the OAuth 2.0 Device Authorization Grant flow for OpenAI.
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
         * Poll Device Auth
         * @description Poll OpenAI for the authorization grant tied to a previously-started
         *     device_auth_id, and on success exchange + persist tokens.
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
         * Cancel Device Auth
         * @description Drop a pending device-code session. Idempotent: silently no-ops if the
         *     session is already gone (expired or completed). Call it when the user cancels
         *     mid-polling.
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
         * List Connected Providers
         * @description List all OAuth providers connected to the authenticated user's account.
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
         * Disconnect Provider
         * @description Remove the stored OAuth tokens for the given provider.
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
         * List Builds
         * @description The caller's build/refine jobs for a self face, newest first (default: just
         *     the latest). This is the durable re-attach handle: a client that lost its
         *     job_id (quit/crash mid-build) calls this to find the current or last attempt
         *     and resumes polling it. `kind` distinguishes refine jobs (best-effort, since both
         *     kinds share the job table).
         */
        get: operations["list_builds_v1_style_builds_get"];
        put?: never;
        /**
         * Start Build
         * @description Build a face's style from the material you uploaded to it.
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
        /** Get Build */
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
         * List Style Versions
         * @description The styles kept for this face: the active one and the step before it.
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
         * Revert Style Version
         * @description Go back one step: reactivate the style this face had before the last build.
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
         * Purge Style
         * @description Delete the face's style build, and nothing else.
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
         * List Runs
         * @description This caller's benchmark runs, newest first.
         */
        get: operations["list_runs_v1_benchmark_runs_get"];
        put?: never;
        /**
         * Start Run
         * @description Start a benchmark of a face you own against a reference model.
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
        /** Get Run */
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
         * Get Results
         * @description The finished result: winner, gap and its interval, by length and by medium.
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
         * Start Fidelity
         * @description Start a fidelity run on a face you own: ten blind turns, scored out of 10.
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
         * Fidelity Turn
         * @description Send this turn's message. Returns two answers, `a` and `b`, in random order.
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
         * Fidelity Choice
         * @description Pick `a` or `b` for a turn, and accept it or send a correction. Returns the turn's
         *     score; after the tenth turn the run's score is saved on the face.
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
         * Get Fidelity Run
         * @description A run's progress, its turns and, once finished, its score. Which answer was the
         *     face's is shown only after the run is finished.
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
         * Save Fidelity Thread
         * @description Save a finished run's conversation as a thread on the face, so it can be compiled.
         *     Each turn becomes your message and the reply you settled on: your correction where you
         *     made one, otherwise the answer you accepted.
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
         * @description OpenAI's Decisions API: `input` and an array of `questions`, answered in OpenAI's format.
         *     `model` is `@<owner>~<face>:maestro-1/<decision model>` (a composite `(@you~a | @you~b):maestro-1/<dm>`
         *     too, operators | & - ^; `maestro-1-fast` for
         *     the steering sooner, at 10x on the steering). No `cause` is returned. Jev's System One
         *     format is served at POST /v1/systemone.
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
         * Systemone
         * @description TypeSafe Jev's System One API: `state` and `questions` keyed by id, answered in Jev's
         *     format. `model` is `@<owner>~<face>:maestro-1/<decision model>` (a composite
         *     `(@you~a | @you~b):maestro-1/<dm>` too, operators | & - ^;
         *     `maestro-1-fast` for the steering sooner, at 10x on the steering). No `cause` is
         *     returned. OpenAI's Decisions format is served at POST /v1/decisions.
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
        /** Choices */
        post: operations["choices_v1_choices_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/causes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Causes
         * @deprecated
         * @description Refused, 422, nothing charged: the face's cause is never returned. To steer a
         *     decision use POST /v1/decisions with `@<owner>~<face>:maestro-1/<decision model>`; for the face's own
         *     options, POST /v1/choices with `@<owner>~<face>:maestro-1`.
         */
        post: operations["causes_v1_causes_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Session
         * @description Turns that send its id as `session` are grouped
         *     in it, and `POST /v1/sessions/{id}/compact` writes the face's cause over all of them.
         */
        post: operations["create_session_v1_sessions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Session */
        get: operations["get_session_v1_sessions__session_id__get"];
        put?: never;
        post?: never;
        /** Close Session */
        delete: operations["close_session_v1_sessions__session_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/sessions/{session_id}/compact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compact Session
         * @description The face's cause over the whole session, stored under a `compaction_id`. Send
         *     `"compaction": "<compaction_id>"` on a later request with the same face to use it in place
         *     of the history. Billed at the cause rate (GET /v1/rates `cause`).
         */
        post: operations["compact_session_v1_sessions__session_id__compact_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List States
         * @deprecated
         * @description The caller's own open, unexpired states, newest first, `limit` (1 to 100, default 20)
         *     at a time, starting after the state `after` (an id from an earlier page; any other is a
         *     422): {object: "list", data, first_id, last_id, has_more}. Each is the state as GET
         *     /v1/states/{id} shows it.
         */
        get: operations["list_states_v1_conversations_get"];
        put?: never;
        /**
         * Create Conversation
         * @deprecated
         * @description Open a state. `name` (up to 128 characters) and `description` (up to 1024) are optional text for
         *     finding the state again with `GET /v1/states?q=`; null or "" is none. `causes_visible` (default true) shows one face the other faces' causes. `items`
         *     (optional) are the first items: the client's messages and premise readings, each premise
         *     {key, value, description, status, depends_on, role, origin} as on `POST /v1/states/{id}/items`;
         *     `premises` is taken as there, with `items` or alone (both: items first, as one write). `version` is 23 (the default) or 22. Any other top-level field is refused with a 422 that names it.
         */
        post: operations["create_conversation_v1_conversations_post"];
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
         * List States
         * @description The caller's own open, unexpired states, newest first, `limit` (1 to 100, default 20)
         *     at a time, starting after the state `after` (an id from an earlier page; any other is a
         *     422): {object: "list", data, first_id, last_id, has_more}. Each is the state as GET
         *     /v1/states/{id} shows it.
         */
        get: operations["list_states_v1_states_get"];
        put?: never;
        /**
         * Create Conversation
         * @description Open a state. `name` (up to 128 characters) and `description` (up to 1024) are optional text for
         *     finding the state again with `GET /v1/states?q=`; null or "" is none. `causes_visible` (default true) shows one face the other faces' causes. `items`
         *     (optional) are the first items: the client's messages and premise readings, each premise
         *     {key, value, description, status, depends_on, role, origin} as on `POST /v1/states/{id}/items`;
         *     `premises` is taken as there, with `items` or alone (both: items first, as one write). `version` is 23 (the default) or 22. Any other top-level field is refused with a 422 that names it.
         */
        post: operations["create_conversation_v1_states_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Conversation
         * @description The state. `version` is 23 (the default) or 22; it changes nothing here.
         */
        get: operations["get_conversation_v1_states__conversation_id__get"];
        put?: never;
        post?: never;
        /**
         * Close Conversation
         * @description Closes it: no more turns join it. Its items go with it when it expires.
         */
        delete: operations["close_conversation_v1_states__conversation_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Conversation
         * @description Set a state's `name` (up to 128 characters) and/or `description` (up to 1024). A field
         *     left out is unchanged; null or "" clears it. Returns the state.
         */
        patch: operations["update_conversation_v1_states__conversation_id__patch"];
        trace?: never;
    };
    "/v1/states/{conversation_id}/fork": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Fork State
         * @description Copy the caller's own state as it stood at an item into a new state:
         *     `at` (an item id; without it, every item), `name` and `description` (optional; each
         *     defaults to the original's, null or "" clears it). The copy holds the items up to and
         *     including `at`, verbatim and in order and numbered again from the new state's own counter,
         *     so its premises, statuses, decisions and choices read as they did there; it has the
         *     original's `model` and `causes_visible`, a fresh expiry, and no claims. Returns the new
         *     state, as GET /v1/states/{id} shows it, with `forked_from: {id, at}`. The original is
         *     unchanged. 404 for a state that is not yours or has expired; 422 for an `at` that is not
         *     one of its items. Mechanics in `core/services/state_fork.py`.
         */
        post: operations["fork_state_v1_states__conversation_id__fork_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/conversations/{conversation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Conversation
         * @deprecated
         * @description The state. `version` is 23 (the default) or 22; it changes nothing here.
         */
        get: operations["get_conversation_v1_conversations__conversation_id__get"];
        put?: never;
        post?: never;
        /**
         * Close Conversation
         * @deprecated
         * @description Closes it: no more turns join it. Its items go with it when it expires.
         */
        delete: operations["close_conversation_v1_conversations__conversation_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/conversations/{conversation_id}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Items
         * @deprecated
         * @description The conversation's items, paged as OpenAI's list of conversation items is:
         *     `limit` (1 to 100, default 20) at a time, `order` `desc` (newest first, the default) or
         *     `asc`, starting after the item `after`; `first_id`, `last_id` and `has_more` say where the
         *     page sits. `format=faces` (the default) keeps our fields and adds the premises in force now
         *     (each key's latest reading, whole on every page); `format=openai` returns only OpenAI's
         *     item types and fields.
         */
        get: operations["list_items_v1_conversations__conversation_id__items_get"];
        put?: never;
        /**
         * Add Items
         * @deprecated
         * @description A newer reading of a key replaces it
         *     from here on, and the response lists `decisions_made_under_old_values`: every earlier
         *     decision made while a key read here held a different value. Nothing is re-decided.
         */
        post: operations["add_items_v1_conversations__conversation_id__items_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Items
         * @description The conversation's items, paged as OpenAI's list of conversation items is:
         *     `limit` (1 to 100, default 20) at a time, `order` `desc` (newest first, the default) or
         *     `asc`, starting after the item `after`; `first_id`, `last_id` and `has_more` say where the
         *     page sits. `format=faces` (the default) keeps our fields and adds the premises in force now
         *     (each key's latest reading, whole on every page); `format=openai` returns only OpenAI's
         *     item types and fields.
         */
        get: operations["list_items_v1_states__conversation_id__items_get"];
        put?: never;
        /**
         * Add Items
         * @description A newer reading of a key replaces it
         *     from here on, and the response lists `decisions_made_under_old_values`: every earlier
         *     decision made while a key read here held a different value. Nothing is re-decided.
         */
        post: operations["add_items_v1_states__conversation_id__items_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/synopsis": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * State Synopsis
         * @description What to do next in the state: `next` (the first goal premise not achieved whose
         *     goal premises under it all are), `frontier` (what blocks it, each with its action: test,
         *     decide, ask, expand or reopen, ordered by path weight), `changed` (the items written after
         *     `since`, an item id), `outline` (the support tree under each goal premise) and `text`
         *     (next, frontier and changed in under 1,500 characters). A goal premise the agent set
         *     invalidated is never `next` and nothing under it is offered as work; the outline still
         *     shows it. Mechanics in `core/services/synopsis.py`.
         */
        get: operations["state_synopsis_v1_states__conversation_id__synopsis_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Claim Item
         * @description Lease a premise to one agent: {key, agent, ttl_seconds (1 to 86400,
         *     default 900)} -> {object: "claim", id, key, agent, since, expires_at}. While it holds, the
         *     item is out of the synopsis's `ready`; it ends when it expires, is released (DELETE), or the
         *     premise's own status changes. Another agent's claim on the key is a 409; the same agent
         *     claiming again renews it. Mechanics in `core/services/claims.py`.
         */
        post: operations["claim_item_v1_states__conversation_id__claims_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/claims/{claim_id}": {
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
         * Release Claim
         * @description Release a claim: 404 when it is not a claim holding now.
         */
        delete: operations["release_claim_v1_states__conversation_id__claims__claim_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/conversations/{conversation_id}/compact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compact Conversation
         * @deprecated
         * @description `POST /v1/sessions/{id}/compact` under the conversation's name. A conversation open to
         *     any face names the face to compact in `model` (`@face`, as on POST /v1/states).
         */
        post: operations["compact_conversation_v1_conversations__conversation_id__compact_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/compact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Compact Conversation
         * @description `POST /v1/sessions/{id}/compact` under the conversation's name. A conversation open to
         *     any face names the face to compact in `model` (`@face`, as on POST /v1/states).
         */
        post: operations["compact_conversation_v1_states__conversation_id__compact_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/premises": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Premise Add
         * @description premise:add, create only (409 when the key exists). `and` or `or`: the parent it
         *     refines, as a sub-goal or an alternative; a premise has one operator, so an OR child under
         *     an AND premise (or the reverse) is a 422. `on`: the inputs it reads. `role` goal or test;
         *     none is a fact. `await`: human, environment, a test's key or none. `said`: the human's
         *     words, stored once and linked. `as`: the writer, which a claim names.
         */
        post: operations["premise_add_v1_states__conversation_id__premises_post"];
        /**
         * Premise Delete
         * @description premise:delete: the premise and its edges are removed (its history keeps them); no
         *     status changes, nothing cascades.
         */
        delete: operations["premise_delete_v1_states__conversation_id__premises_delete"];
        options?: never;
        head?: never;
        /**
         * Premise Edit
         * @description premise:edit, a partial update of `key` (404 when it does not exist). `to` renames it;
         *     references follow. `await none` with a new `value` fills it. A test's run is an edit:
         *     `status` verified or invalidated, with `evidence`; the alternatives it ran on are recorded,
         *     and a later choice of another one leaves it open again. `note`: a message linked to it.
         *     `op` (and, or) switches every child of the premise to that operator; `and` / `or` (a
         *     parent's key) moves the premise under that parent, as a sub-goal or a candidate.
         */
        patch: operations["premise_edit_v1_states__conversation_id__premises_patch"];
        trace?: never;
    };
    "/v1/states/{conversation_id}/note": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Note
         * @description A note: a message linked to the premise `key`.
         */
        post: operations["note_v1_states__conversation_id__note_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/claim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Claim
         * @description premise:claim: `agent` claims the branch of `key` (the premise and everything refined
         *     under it) for `ttl_seconds` (default 30 minutes); a write into it by anyone else is a 409.
         *     Claiming it again renews it.
         */
        post: operations["claim_v1_states__conversation_id__claim_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Release
         * @description premise:claim --release: the claims on `key` (held by `agent`, when given).
         */
        post: operations["release_v1_states__conversation_id__release_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/release-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Release Session
         * @description The session-end hook: releases every claim taken in `session` (default: the
         *     X-Headwaters-Session header).
         */
        post: operations["release_session_v1_states__conversation_id__release_session_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/proof": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * State Get
         * @description state:get: the whole proof. `format` text (the outline: one line per premise, numbered,
         *     [x] proved, [ ] open, [-] refuted, and the last line: proved or open, the weakest link and
         *     what would prove it), json (the raw fields), problog or dot. `all`: pruned alternatives
         *     too. `query`: the premises that best match it, by meaning.
         */
        get: operations["state_get_v1_states__conversation_id__proof_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/states/{conversation_id}/premise": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Premise Get
         * @description premise:get: one premise and its branch (`depth` levels, default all), or with `up` the
         *     path from its root down to it; then every message linked to it in full (what the human
         *     said, notes, evidence). `query`: a search limited to that branch.
         */
        get: operations["premise_get_v1_states__conversation_id__premise_get"];
        put?: never;
        post?: never;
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
        /** APIKeyListResponse */
        APIKeyListResponse: {
            /** Id */
            id: string;
            /** Key Prefix */
            key_prefix: string;
            /** Name */
            name: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Last Used At */
            last_used_at: string | null;
            /** Expires At */
            expires_at: string | null;
            /** Revoked */
            revoked: boolean;
            /** Scopes */
            scopes: string[];
            /** Budget Usd */
            budget_usd: number | null;
            /** Spent Usd */
            spent_usd: number;
            /** Allowed Face Ids */
            allowed_face_ids: string[] | null;
            /** Allowed Llm Models */
            allowed_llm_models: string[] | null;
        };
        /** AccountClosePreview */
        AccountClosePreview: {
            /** Account Uid */
            account_uid: string;
            /** Username */
            username?: string | null;
            /** Email */
            email?: string | null;
            /** Face Count */
            face_count: number;
            /** Faces */
            faces: unknown[];
            /** Blockers */
            blockers: unknown[];
            /** Would Free */
            would_free: {
                [key: string]: unknown;
            };
            /** Retained */
            retained: unknown[];
        };
        /** AccountCloseResult */
        AccountCloseResult: {
            /** Closed */
            closed: boolean;
            /** Subscription Cancelled */
            subscription_cancelled?: {
                [key: string]: unknown;
            } | null;
            /** Account Uid */
            account_uid: string;
            /** Was Username */
            was_username?: string | null;
            /** Was Email */
            was_email?: string | null;
            /** Faces Deleted */
            faces_deleted: unknown[];
            /** Released */
            released: {
                [key: string]: unknown;
            };
            /** Retained */
            retained: unknown[];
            /** Archived At */
            archived_at: string;
            /** Conversations Deleted */
            conversations_deleted?: {
                [key: string]: unknown;
            } | null;
        };
        AccountStateResponse: {
            [key: string]: unknown;
        };
        /** AddGroupMembersRequest */
        AddGroupMembersRequest: {
            /** Iam Id */
            iam_id?: string | null;
            /** Iam Ids */
            iam_ids?: string[] | null;
        };
        /** BalanceResponse */
        BalanceResponse: {
            /** Iam Id */
            iam_id: string;
            /** Balance Usd */
            balance_usd: number;
            /** Frozen */
            frozen: boolean;
            /** Has Payment Method */
            has_payment_method: boolean;
            /** Is Active */
            is_active: boolean;
        };
        /** Body_transcribe_face_file_v1_faces__face_id__transcribe_post */
        Body_transcribe_face_file_v1_faces__face_id__transcribe_post: {
            /** File */
            file: string;
        };
        /** Body_upload_face_avatar_v1_faces__face_id__avatar_upload_put */
        Body_upload_face_avatar_v1_faces__face_id__avatar_upload_put: {
            /** File */
            file: string;
        };
        /** Body_upload_face_source_file_v1_faces__face_id__upload_post */
        Body_upload_face_source_file_v1_faces__face_id__upload_post: {
            /** File */
            file: string;
        };
        /** BuildJobResponse */
        BuildJobResponse: {
            /** Job Id */
            job_id: string;
            /** Status */
            status: string;
        };
        /**
         * BuildListResponse
         * @description Jobs for a self face, newest first: the durable re-attach handle when the
         *     client lost its job_id (app quit/crash mid-build). Each entry also carries
         *     `kind` ("build" | "refine", best-effort) and `created_at`.
         */
        BuildListResponse: {
            /** Self Face */
            self_face: string;
            /** Jobs */
            jobs: {
                [key: string]: unknown;
            }[];
        };
        /**
         * BuildRequest
         * @description Build a face's style from material you have uploaded to it.
         */
        BuildRequest: {
            /** Self Face */
            self_face: string;
            /**
             * Model
             * @default gpt-6-luna
             */
            model?: string;
            /**
             * Oauth Only
             * @default false
             */
            oauth_only?: boolean;
            /** Sources */
            sources: components["schemas"]["SourceRef"][];
            /**
             * Compile
             * @default true
             */
            compile?: boolean;
        };
        /** BuildStatusResponse */
        BuildStatusResponse: {
            /** Job Id */
            job_id: string;
            /** Status */
            status: string;
            /**
             * Media
             * @default []
             */
            media?: string[];
            /** Medium */
            medium?: string | null;
            /** Progress */
            progress?: {
                [key: string]: unknown;
            } | null;
            /** Report */
            report?: {
                [key: string]: unknown;
            } | null;
            /** Face Id */
            face_id?: string | null;
            /** Version Id */
            version_id?: string | null;
            /** Error */
            error?: string | null;
            /** Error Code */
            error_code?: string | null;
        };
        /** CancelSubscriptionResponse */
        CancelSubscriptionResponse: {
            /** Canceled At Period End */
            canceled_at_period_end: boolean;
            /** Current Period End */
            current_period_end: string | null;
        };
        /** CardSetupRequest */
        CardSetupRequest: {
            /**
             * Make Default
             * @default true
             */
            make_default?: boolean;
        };
        /** ChangePasswordRequest */
        ChangePasswordRequest: {
            /** Current Password */
            current_password: string;
            /** New Password */
            new_password: string;
        };
        /** CheckoutResponse */
        CheckoutResponse: {
            /** Checkout Url */
            checkout_url: string;
        };
        /** CompileDocumentEditRequest */
        CompileDocumentEditRequest: {
            /** Label */
            label?: string | null;
            /** Content */
            content?: string | null;
            /** Perspective */
            perspective?: string | null;
            /** Medium */
            medium?: string | null;
        };
        /**
         * CompileDocumentPrepareResponse
         * @description The 202 from POST /compile/documents/{id}/make: the compile is queued. Poll GET
         *     /compile/documents/{id} for `status` and `progress`.
         */
        CompileDocumentPrepareResponse: {
            /** Document Id */
            document_id: string;
            /** Alias */
            alias: string;
            /** Label */
            label: string;
            /**
             * Status
             * @default queued
             */
            status?: string;
            /**
             * Progress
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
         * @description Shared shape for submit, get, edit responses.
         */
        CompileDocumentResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Document Id */
            document_id: string;
            /** Alias */
            alias: string;
            /** Label */
            label: string;
            /** Source */
            source: string;
            /** Version */
            version: number;
            /** Content */
            content: string;
            /** Token Count */
            token_count: number;
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /** Synced */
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
             * @default false
             */
            read_only?: boolean;
            /**
             * Perspective
             * @default first-person
             */
            perspective?: string;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Medium */
            medium?: string | null;
            /**
             * Warnings
             * @description Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /** Stall Reason */
            stall_reason?: string | null;
            /** Error Code */
            error_code?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /** Word Count */
            word_count?: number | null;
            /** Compile Min Words */
            compile_min_words?: number | null;
            /** Style */
            style?: {
                [key: string]: unknown;
            } | null;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
        /** CompileDocumentSubmitRequest */
        CompileDocumentSubmitRequest: {
            /** Alias */
            alias: string;
            /** Label */
            label?: string | null;
            /** Content */
            content: string;
            /**
             * Perspective
             * @default first-person
             * @enum {string}
             */
            perspective?: "first-person" | "third-person";
            /** Medium */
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
         * @description One message being read back from a thread.
         */
        CompileMessageObject: {
            /** Role */
            role: string;
            /** Content */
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
         * @description Lightweight status-only response for polling. No messages or content.
         */
        CompileStatusResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Id */
            id: string;
            /** Alias */
            alias: string;
            /** Label */
            label?: string | null;
            /** Stall Reason */
            stall_reason?: string | null;
            /** Error Code */
            error_code?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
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
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /** Word Count */
            word_count?: number | null;
            /** Compile Min Words */
            compile_min_words?: number | null;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
        /** CompileThreadGetResponse */
        CompileThreadGetResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Thread Id */
            thread_id: string;
            /** Label */
            label: string;
            /** Alias */
            alias: string;
            /** Source */
            source: string;
            /** Messages */
            messages: components["schemas"]["CompileMessageObject"][];
            /** Message Count */
            message_count: number;
            /** Messages Archived */
            messages_archived: number;
            /** Synced */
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
            /** Token Count */
            token_count: number;
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /** Interviewer Billing Source */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Corpus Medium */
            corpus_medium?: string | null;
            /** Medium */
            medium?: string | null;
            /** Stall Reason */
            stall_reason?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
        /** CompileThreadListItem */
        CompileThreadListItem: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Thread Id */
            thread_id: string;
            /** Label */
            label: string;
            /** Alias */
            alias: string;
            /** Source */
            source: string;
            /** Message Count */
            message_count: number;
            /** Messages Archived */
            messages_archived: number;
            /** Synced */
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
            /** Token Count */
            token_count: number;
            /** User Token Count */
            user_token_count: number;
            /**
             * Authored Message Count
             * @default 0
             */
            authored_message_count?: number;
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /**
             * Read Only
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Stall Reason */
            stall_reason?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /** Style */
            style?: {
                [key: string]: unknown;
            } | null;
            /** Corpus Medium */
            corpus_medium?: string | null;
            /** Medium */
            medium?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
         * @description The 202 from POST /compile/threads/{id}/make: the compile is queued. Poll GET
         *     /compile/threads/{id} for `status` and `progress`.
         */
        CompileThreadMakeResponse: {
            /** Thread Id */
            thread_id: string;
            /**
             * Status
             * @default queued
             */
            status?: string;
            /**
             * Progress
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
         * @description Shared shape for /start and /messages responses. `status` and `progress` are the
         *     compile's, as on GET.
         */
        CompileThreadResponse: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Thread Id */
            thread_id: string;
            /** Label */
            label: string;
            /** Alias */
            alias: string;
            message: components["schemas"]["CompileMessageObject"];
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /**
             * Tokens Charged
             * @default 0
             */
            tokens_charged?: number;
            /** Interviewer Billing Source */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @default false
             */
            read_only?: boolean;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
        /** CompileThreadSendRequest */
        CompileThreadSendRequest: {
            /** Message */
            message: string;
            /** Interviewer Billing Source */
            interviewer_billing_source?: string | null;
        };
        /** CompileThreadStartRequest */
        CompileThreadStartRequest: {
            /** Label */
            label: string;
            /** Alias */
            alias: string;
            /** Interviewer Billing Source */
            interviewer_billing_source?: string | null;
        };
        /** ConnectedProvider */
        ConnectedProvider: {
            /** Provider */
            provider: string;
            /** Scope */
            scope: string | null;
            /** Connected At */
            connected_at: string;
            /** Chatgpt Account Id */
            chatgpt_account_id?: string | null;
            /** Chatgpt Plan Type */
            chatgpt_plan_type?: string | null;
            /** Account Email */
            account_email?: string | null;
        };
        /** CorpusDeleteResponse */
        CorpusDeleteResponse: {
            /** Deleted */
            deleted: boolean;
            /** Alias */
            alias: string;
            /** Medium */
            medium?: string | null;
            /** Threads Deleted */
            threads_deleted: number;
            /** Messages Deleted */
            messages_deleted: number;
        };
        /** CreateAPIKeyRequest */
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
             * Scopes
             * @default [
             *       "v1:*"
             *     ]
             */
            scopes?: string[] | null;
            /**
             * Budget Usd
             * @description Lifetime spend cap in USD. Omit for no cap.
             */
            budget_usd?: number | null;
            /** Allowed Face Ids */
            allowed_face_ids?: string[] | null;
            /** Allowed Llm Models */
            allowed_llm_models?: string[] | null;
        };
        /** CreateAPIKeyResponse */
        CreateAPIKeyResponse: {
            /** Key */
            key: string;
            /** Id */
            id: string;
            /** Name */
            name: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Expires At */
            expires_at: string | null;
            /** Key Prefix */
            key_prefix: string;
            /** Budget Usd */
            budget_usd: number | null;
            /** Spent Usd */
            spent_usd: number;
            /** Allowed Face Ids */
            allowed_face_ids: string[] | null;
            /** Allowed Llm Models */
            allowed_llm_models: string[] | null;
        };
        /**
         * CreateFaceRequest
         * @description Request to create a new face.
         */
        CreateFaceRequest: {
            /** Name */
            name: string;
            /** Alias */
            alias: string;
            /** Specialty */
            specialty?: string | null;
            /** Description */
            description?: string | null;
            /**
             * Basic Facts
             * @default {}
             */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /**
             * Default Tools
             * @default []
             */
            default_tools?: string[] | null;
            /** Default Model */
            default_model?: string | null;
            /** Formula */
            formula?: string | null;
            /** Profile Addendum */
            profile_addendum?: string | null;
        };
        /** CreateGroupRequest */
        CreateGroupRequest: {
            /** Name */
            name: string;
            /** Description */
            description?: string | null;
            /** Protocol */
            protocol?: string | null;
        };
        /** DecisionUsage */
        DecisionUsage: {
            /** Input Tokens */
            input_tokens: number;
            /** Output Tokens */
            output_tokens: number;
            /** Input Tokens Details */
            input_tokens_details?: {
                [key: string]: unknown;
            } | null;
            /** Output Tokens Details */
            output_tokens_details?: {
                [key: string]: unknown;
            } | null;
            /** Total Tokens */
            total_tokens?: number | null;
        };
        /**
         * DetailedError
         * @description Detailed error information.
         */
        DetailedError: {
            /** Code */
            code: string;
            /** Message */
            message: string;
            /** Details */
            details?: {
                [key: string]: unknown;
            } | null;
        };
        /** DeviceCancelRequest */
        DeviceCancelRequest: {
            /** Device Auth Id */
            device_auth_id: string;
        };
        /** DevicePollRequest */
        DevicePollRequest: {
            /** Device Auth Id */
            device_auth_id: string;
        };
        /** DevicePollResponse */
        DevicePollResponse: {
            /** Status */
            status: string;
            /** Retry After */
            retry_after?: number | null;
            /** Chatgpt Account Id */
            chatgpt_account_id?: string | null;
            /** Chatgpt Plan Type */
            chatgpt_plan_type?: string | null;
            /** Account Email */
            account_email?: string | null;
        };
        /** DeviceStartResponse */
        DeviceStartResponse: {
            /** Device Auth Id */
            device_auth_id: string;
            /** User Code */
            user_code: string;
            /** Verification Uri */
            verification_uri: string;
            /** Interval */
            interval: number;
            /** Expires At */
            expires_at: string;
        };
        /** FaceAvatarListResponse */
        FaceAvatarListResponse: {
            /** Alias */
            alias: string;
            /** Owned By */
            owned_by?: string | null;
            /** Current Version */
            current_version?: number | null;
            /** Versions */
            versions: components["schemas"]["FaceAvatarVersion"][];
        };
        /**
         * FaceAvatarSaveResponse
         * @description The version just written, and where to fetch it.
         */
        FaceAvatarSaveResponse: {
            /** Version */
            version: number;
            /**
             * Stale
             * @default false
             */
            stale?: boolean;
            /** Etag */
            etag: string;
            /** Rows */
            rows: number;
            /** Cols */
            cols: number;
            /** Bytes */
            bytes: number;
            /** Seed */
            seed?: number | null;
            /** Created At */
            created_at?: string | null;
            /** Alias */
            alias: string;
            /** Url */
            url: string;
            /** Current Url */
            current_url: string;
            /** Amount Charged Usd */
            amount_charged_usd: number;
        };
        /**
         * FaceAvatarUploadResponse
         * @description The uploaded picture, after it has become a dot matrix and the file is gone.
         */
        FaceAvatarUploadResponse: {
            /** Alias */
            alias: string;
            /**
             * Source
             * @default uploaded
             */
            source?: string;
            /** Cols */
            cols: number;
            /** Rows */
            rows: number;
            /** Source Width */
            source_width?: number | null;
            /** Source Height */
            source_height?: number | null;
            /** Replaced */
            replaced: boolean;
            /** Url */
            url: string;
        };
        /**
         * FaceAvatarVersion
         * @description One stored avatar version. Metadata only; the picture is a separate GET.
         */
        FaceAvatarVersion: {
            /** Version */
            version: number;
            /**
             * Stale
             * @default false
             */
            stale?: boolean;
            /** Etag */
            etag: string;
            /** Rows */
            rows: number;
            /** Cols */
            cols: number;
            /** Bytes */
            bytes: number;
            /** Seed */
            seed?: number | null;
            /** Created At */
            created_at?: string | null;
        };
        /**
         * FaceGroupItem
         * @description Embedded group summary on a face response.
         */
        FaceGroupItem: {
            /** Id */
            id: string;
            /** Name */
            name: string;
        };
        /**
         * FaceGroupsResponse
         * @description Response shape for ``PUT /v1/faces/{alias}/groups``: the post-update list.
         */
        FaceGroupsResponse: {
            /** Groups */
            groups: components["schemas"]["FaceGroupItem"][];
        };
        /**
         * FaceListResponse
         * @description List response for faces.
         */
        FaceListResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["FaceObject"][];
            /** Next Cursor */
            next_cursor?: string | null;
            /**
             * Has More
             * @default false
             */
            has_more?: boolean;
        };
        /**
         * FaceObject
         * @description Public representation of a face.
         */
        FaceObject: {
            /** Alias */
            alias: string;
            /** Uid */
            uid?: string | null;
            /**
             * Object
             * @default face
             */
            object?: string;
            /** Created */
            created: number;
            /** Owned By */
            owned_by: string;
            /** Name */
            name?: string | null;
            /** Specialty */
            specialty?: string | null;
            /** Description */
            description?: string | null;
            /** Fit */
            fit?: number | null;
            /** Basic Facts */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /** Default Tools */
            default_tools?: string[] | null;
            /** Default Model */
            default_model?: string | null;
            /** Formula */
            formula?: string | null;
            /** Profile Addendum */
            profile_addendum?: string | null;
            /** Published */
            published?: boolean | null;
            /** Via */
            via?: string[] | null;
            /** Shared With */
            shared_with?: string[] | null;
            /** Read Only */
            read_only?: boolean | null;
            /** Warnings */
            warnings?: string[] | null;
            /** Fidelity */
            fidelity?: number | null;
            /** Fidelity At */
            fidelity_at?: string | null;
            /** Fidelity Competitor */
            fidelity_competitor?: string | null;
            /** Tags */
            tags?: string[] | null;
            /** Groups */
            groups?: components["schemas"]["FaceGroupItem"][] | null;
            /** Component Counts */
            component_counts?: number[] | null;
            /** Compiled */
            compiled?: boolean | null;
            /** Avatar Status */
            avatar_status?: string | null;
            /** Avatar Version */
            avatar_version?: number | null;
            /** Avatar Uploaded */
            avatar_uploaded?: boolean | null;
            /** Owner Followed */
            owner_followed?: boolean | null;
            /** Owner Avatar */
            owner_avatar?: boolean | null;
            /** Usage */
            usage?: {
                [key: string]: number;
            } | null;
            /** Updated At */
            updated_at?: string | null;
            /** Compile Tokens Synced */
            compile_tokens_synced?: number | null;
            /** Last Synced At */
            last_synced_at?: string | null;
            /**
             * Styles
             * @description The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.
             */
            readonly styles: string[];
        };
        /** FidelityChoiceRequest */
        FidelityChoiceRequest: {
            /**
             * Pick
             * @enum {string}
             */
            pick: "a" | "b";
            /**
             * Correction
             * @description What the person would actually have said, if the answer you picked is not quite right. Leave it out to accept the answer.
             */
            correction?: string | null;
        };
        /** FidelityStartRequest */
        FidelityStartRequest: {
            /**
             * Competitor
             * @description The chat model the face is compared with. Defaults to the cheapest chat model a ChatGPT plan can run.
             */
            competitor?: string | null;
            /**
             * Model
             * @description The model the face answers on. Defaults to the face's own default model.
             */
            model?: string | null;
        };
        /** FidelityTurnRequest */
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
             * @default 0
             */
            following?: number;
            /** Followers */
            followers?: number | null;
        };
        /**
         * FollowResponse
         * @description The result of following or unfollowing.
         */
        FollowResponse: {
            /**
             * Object
             * @default follow
             */
            object?: string;
            /** Username */
            username: string;
            /** Is Following */
            is_following: boolean;
            /**
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
        };
        /** ForgotPasswordRequest */
        ForgotPasswordRequest: {
            /** Email */
            email: string;
        };
        /** Group */
        Group: {
            /** Id */
            id: string;
            /** Name */
            name: string;
            /** Tags */
            tags?: string[] | null;
            /** Description */
            description?: string | null;
            /** Protocol */
            protocol?: string | null;
            /** Member Count */
            member_count?: number | null;
            /** Kind */
            kind?: string | null;
            /** Created At */
            created_at?: string | null;
            /** Updated At */
            updated_at?: string | null;
        };
        /** GroupListResponse */
        GroupListResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["Group"][];
        };
        /** GroupMember */
        GroupMember: {
            /** Iam Id */
            iam_id: string;
            /** Alias */
            alias?: string | null;
            /**
             * Reachable
             * @default true
             */
            reachable?: boolean;
            /** Unreachable Reason */
            unreachable_reason?: string | null;
        };
        /** GroupMembersResponse */
        GroupMembersResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["GroupMember"][];
        };
        /** HTTPValidationError */
        HTTPValidationError: {
            /** Detail */
            detail?: components["schemas"]["ValidationError"][];
        };
        /** ImportRequest */
        ImportRequest: {
            /** Url */
            url: string;
            /**
             * Type
             * @default document
             */
            type?: string;
            /**
             * Perspective
             * @default third-person
             */
            perspective?: string;
            /** Face Speaker */
            face_speaker?: string | null;
            /** Medium */
            medium?: string | null;
        };
        /** InvoiceItem */
        InvoiceItem: {
            /** Id */
            id: string;
            /** Date */
            date: string;
            /** Amount Usd */
            amount_usd: number;
            /** Status */
            status: string;
            /** Type */
            type: string;
            /** Receipt Url */
            receipt_url: string | null;
            /** Description */
            description: string | null;
        };
        /**
         * LLMCostRow
         * @description One row in the GET /v1/billing/llm-costs response.
         */
        LLMCostRow: {
            /** Llm Model */
            llm_model: string;
            /** Lab */
            lab?: string | null;
            /** Input Cost Per Million */
            input_cost_per_million: number;
            /** Output Cost Per Million */
            output_cost_per_million: number;
            /**
             * Markup Rate
             * @default 0
             */
            markup_rate?: number;
            /**
             * Prices Include Markup
             * @default false
             */
            prices_include_markup?: boolean;
            /** Billing Unit */
            billing_unit?: string | null;
            /** Unit Cost Usd */
            unit_cost_usd?: number | null;
            /** Billing Applies To */
            billing_applies_to?: string | null;
            /** User Input Tokens */
            user_input_tokens: number;
            /** User Output Tokens */
            user_output_tokens: number;
            /** User Total Cost Usd */
            user_total_cost_usd: number;
            /** User Request Count */
            user_request_count: number;
        };
        /** LockFaceRequest */
        LockFaceRequest: {
            /** Read Only */
            read_only: boolean;
        };
        /** LockFaceResponse */
        LockFaceResponse: {
            /** Alias */
            alias: string;
            /** Read Only */
            read_only: boolean;
            /**
             * Affected
             * @default []
             */
            affected?: string[];
        };
        /** LoginRequest */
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
            /** Password */
            password: string;
        };
        LoginResponse: {
            [key: string]: unknown;
        };
        MeResponse: {
            [key: string]: unknown;
        };
        /** MediumListResponse */
        MediumListResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["MediumObject"][];
        };
        /** MediumObject */
        MediumObject: {
            /**
             * Object
             * @default medium
             */
            object?: string;
            /** Name */
            name: string;
            /** Description */
            description: string;
            /** Subcategories */
            subcategories: string[];
        };
        /**
         * ModelStatsEntry
         * @description Per-model stats: compile quota + chat billing usage + last sync timestamp.
         */
        ModelStatsEntry: {
            /** Compile Tokens Used */
            compile_tokens_used: number;
            /** Compile Tokens Synced */
            compile_tokens_synced: number;
            /** Compile Quota Reset At */
            compile_quota_reset_at: string | null;
            /** Last Synced At */
            last_synced_at: string | null;
            /** Chat Input Tokens */
            chat_input_tokens: number;
            /** Chat Output Tokens */
            chat_output_tokens: number;
            /** Chat Total Cost Usd */
            chat_total_cost_usd: number;
            /** Component Counts */
            component_counts?: number[] | null;
            /** Compiled */
            compiled?: boolean | null;
            /** Avatar Status */
            avatar_status?: string | null;
            /** Avatar Version */
            avatar_version?: number | null;
            /** Avatar Uploaded */
            avatar_uploaded?: boolean | null;
            /** Usage */
            usage?: {
                [key: string]: number;
            } | null;
            /** Updated At */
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
             * @enum {string}
             */
            type: "predicate" | "choice" | "score" | "refusal";
            /** Name */
            name: string;
            /** Probability */
            probability?: number | null;
            /** Choice */
            choice?: string | null;
            /** Score */
            score?: number | null;
            /** Confidence */
            confidence?: number | null;
            /** Probabilities */
            probabilities?: components["schemas"]["OpenAIDecisionProbability"][] | null;
            /** Refusal */
            refusal?: string | null;
        };
        /** OpenAIDecisionCause */
        OpenAIDecisionCause: {
            /** Name */
            name: string;
            /** Cause */
            cause?: string | null;
        };
        /** OpenAIDecisionProbability */
        OpenAIDecisionProbability: {
            /** Value */
            value: string | number;
            /** Label */
            label?: string | null;
            /** Probability */
            probability: number;
        };
        /**
         * OpenAIDecisionsResponse
         * @description OpenAI's Decisions response, at POST /v1/decisions. With a face, `cause` and `causes`
         *     (one per question, in order) are added; a face alone returns `answers: []` and its cause.
         *     `gpt-6-luna` answers also carry `id` and OpenAI's full `usage` (`input_tokens_details`
         *     with `cached_tokens` and `cache_write_tokens`, `output_tokens_details`, `total_tokens`).
         */
        OpenAIDecisionsResponse: {
            /** Id */
            id?: string | null;
            /**
             * Object
             * @default decision
             * @constant
             */
            object?: "decision";
            /** Model */
            model: string;
            /** Answers */
            answers?: components["schemas"]["OpenAIDecisionAnswer"][];
            /** Cause */
            cause?: string | null;
            /** Causes */
            causes?: components["schemas"]["OpenAIDecisionCause"][] | null;
            usage: components["schemas"]["DecisionUsage"];
            /** Answered By */
            answered_by?: string | null;
            /** Fallback */
            fallback?: {
                [key: string]: string;
            } | null;
        };
        /** PaymentMethodItem */
        PaymentMethodItem: {
            /** Id */
            id: string;
            /** Brand */
            brand: string | null;
            /** Last4 */
            last4: string | null;
            /** Exp Month */
            exp_month: number | null;
            /** Exp Year */
            exp_year: number | null;
            /** Is Default */
            is_default: boolean;
        };
        /** PaymentMethodsResponse */
        PaymentMethodsResponse: {
            /** Default Payment Method */
            default_payment_method: string | null;
            /** Payment Methods */
            payment_methods: components["schemas"]["PaymentMethodItem"][];
        };
        /** PlanChangeResponse */
        PlanChangeResponse: {
            /** Plan */
            plan: string;
            /** Previous Plan */
            previous_plan: string;
            /** Status */
            status: string;
        };
        /** PublishFaceRequest */
        PublishFaceRequest: {
            /** Published */
            published: boolean;
        };
        /** PublishFaceResponse */
        PublishFaceResponse: {
            /** Alias */
            alias: string;
            /** Published */
            published: boolean;
            /** Handle */
            handle?: string | null;
        };
        /** PurgeResponse */
        PurgeResponse: {
            /** Deleted */
            deleted: boolean;
            /** Self Face */
            self_face: string;
            /** Versions Deleted */
            versions_deleted: number;
            /** Build Jobs Deleted */
            build_jobs_deleted: number;
            /** Medium */
            medium?: string | null;
            /**
             * Scoped
             * @default false
             */
            scoped?: boolean;
        };
        /** ReactivateSubscriptionResponse */
        ReactivateSubscriptionResponse: {
            /** Cancel At Period End */
            cancel_at_period_end: boolean;
            /** Current Period End */
            current_period_end: string | null;
        };
        /** RegisterEmailRequest */
        RegisterEmailRequest: {
            /** Name */
            name?: string | null;
            /** Email */
            email: string;
            /** Password */
            password: string;
            /** Username */
            username: string;
            /** Source */
            source?: string | null;
        };
        RegisterResponse: {
            [key: string]: unknown;
        };
        /**
         * ReplaceFaceGroupsRequest
         * @description Request body for ``PUT /v1/faces/{alias}/groups``: set-replace semantics.
         */
        ReplaceFaceGroupsRequest: {
            /** Group Ids */
            group_ids: string[];
        };
        /** ResetPasswordRequest */
        ResetPasswordRequest: {
            /** Token */
            token: string;
            /** New Password */
            new_password: string;
        };
        /** RevertResponse */
        RevertResponse: {
            /** Self Face */
            self_face: string;
            /** Medium */
            medium?: string | null;
            /** From Version */
            from_version: number;
            /** To Version */
            to_version: number;
        };
        /** RunList */
        RunList: {
            /** Runs */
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
        /** RunStatus */
        RunStatus: {
            /** Run Id */
            run_id: string;
            /** Self Face */
            self_face: string;
            /**
             * Status
             * @description One of queued, running, done or failed.
             */
            status: string;
            /** Model */
            model: string;
            /** Reference Model */
            reference_model: string;
            /** Progress */
            progress?: {
                [key: string]: unknown;
            } | null;
            /** Result */
            result?: {
                [key: string]: unknown;
            } | null;
            /** Error */
            error?: string | null;
            /** Created At */
            created_at?: string | null;
        };
        /** SetTagsRequest */
        SetTagsRequest: {
            /** Tags */
            tags: string[];
        };
        /** SetThreadMessagesRequest */
        SetThreadMessagesRequest: {
            /** Messages */
            messages: components["schemas"]["ThreadMessageInput"][];
        };
        /** ShareFaceRequest */
        ShareFaceRequest: {
            /** Shared With */
            shared_with: string[];
        };
        /** ShareFaceResponse */
        ShareFaceResponse: {
            /** Alias */
            alias: string;
            /** Shared With */
            shared_with: string[];
            /** Handle */
            handle?: string | null;
        };
        /**
         * SourceRef
         * @description One thread or document to build from, with the MEDIUM of writing it contains.
         */
        SourceRef: {
            /** Id */
            id: string;
            /** Medium */
            medium?: string | null;
            /**
             * Source Type
             * @description `thread` (the default) or `document`.
             * @default thread
             */
            source_type?: string;
        };
        /** StandardResponse[Dict[str, str]] */
        StandardResponse_Dict_str__str__: {
            /** Success */
            success: boolean;
            /**
             * Messages
             * @default []
             */
            messages?: string[] | null;
            /** Data */
            data?: {
                [key: string]: string;
            } | null;
            /** Error */
            error?: string | components["schemas"]["DetailedError"] | null;
            /** Meta */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /** StandardResponse[LoginResponse] */
        StandardResponse_LoginResponse_: {
            /** Success */
            success: boolean;
            /**
             * Messages
             * @default []
             */
            messages?: string[] | null;
            data?: components["schemas"]["LoginResponse"] | null;
            /** Error */
            error?: string | components["schemas"]["DetailedError"] | null;
            /** Meta */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /** StandardResponse[MeResponse] */
        StandardResponse_MeResponse_: {
            /** Success */
            success: boolean;
            /**
             * Messages
             * @default []
             */
            messages?: string[] | null;
            data?: components["schemas"]["MeResponse"] | null;
            /** Error */
            error?: string | components["schemas"]["DetailedError"] | null;
            /** Meta */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /** StandardResponse[RegisterResponse] */
        StandardResponse_RegisterResponse_: {
            /** Success */
            success: boolean;
            /**
             * Messages
             * @default []
             */
            messages?: string[] | null;
            data?: components["schemas"]["RegisterResponse"] | null;
            /** Error */
            error?: string | components["schemas"]["DetailedError"] | null;
            /** Meta */
            meta?: {
                [key: string]: unknown;
            } | null;
        };
        /** SubscriptionResponse */
        SubscriptionResponse: {
            /** Plan */
            plan: string;
            /** Status */
            status: string;
            /** Face Count */
            face_count: number;
            /** Face Limit */
            face_limit: number | null;
            /** Current Period End */
            current_period_end: string | null;
            /** Is Active */
            is_active: boolean;
            /**
             * Cancel At Period End
             * @default false
             */
            cancel_at_period_end?: boolean;
            /** Allowances */
            allowances?: {
                [key: string]: {
                    [key: string]: unknown;
                };
            } | null;
            /** Rates */
            rates?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * SupportedModelListResponse
         * @description OpenAI-compatible list of supported LLMs.
         */
        SupportedModelListResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["SupportedModelObject"][];
        };
        /**
         * SupportedModelObject
         * @description A supported underlying LLM with pricing.
         */
        SupportedModelObject: {
            /** Id */
            id: string;
            /**
             * Object
             * @default model
             */
            object?: string;
            /** Provider */
            provider: string;
            /**
             * Owned By
             * @default
             */
            owned_by?: string;
            /**
             * Endpoint
             * @default /v1/chat/completions
             */
            endpoint?: string;
            /** Endpoints */
            endpoints?: string[];
            /**
             * Kind
             * @default chat
             */
            kind?: string;
            /**
             * Layer
             * @default downstream
             */
            layer?: string;
            /** Steering */
            steering?: {
                [key: string]: unknown;
            } | null;
            /**
             * Codex Eligible
             * @default false
             */
            codex_eligible?: boolean;
            /** Input Cost Per Million Tokens */
            input_cost_per_million_tokens?: number | null;
            /** Cached Input Cost Per Million Tokens */
            cached_input_cost_per_million_tokens?: number | null;
            /** Cache Write Cost Per Million Tokens */
            cache_write_cost_per_million_tokens?: number | null;
            /** Output Cost Per Million Tokens */
            output_cost_per_million_tokens?: number | null;
            /** Billing Unit */
            billing_unit?: string | null;
            /** Unit Cost Usd */
            unit_cost_usd?: number | null;
            /** Billing Applies To */
            billing_applies_to?: string | null;
            /** Added Tokens Per Request */
            added_tokens_per_request?: number | null;
            /** Markup Applies */
            markup_applies?: boolean | null;
            /** Token Basis */
            token_basis?: string | null;
            /** Included Tokens Per Month */
            included_tokens_per_month?: {
                [key: string]: number;
            } | null;
            /** Rush Input Cost Per Million Tokens */
            rush_input_cost_per_million_tokens?: number | null;
            /** Max Input Tokens */
            max_input_tokens?: number | null;
            /** Max Request Tokens With Face */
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
             * @enum {string}
             */
            type: "noul" | "choice" | "score";
            /** Noul */
            noul?: number | null;
            /** Choice */
            choice?: string | null;
            /** Score */
            score?: number | null;
            /** Confidence */
            confidence?: number | null;
            /** Probabilities */
            probabilities?: {
                [key: string]: number;
            } | null;
        };
        /**
         * SystemOneResponse
         * @description TypeSafe Jev's System One response, at POST /v1/systemone. With a face, `cause` (the
         *     first question's) and `causes` (one per question id) are added; a face alone with no
         *     questions returns `model`, `cause` and `usage`.
         */
        SystemOneResponse: {
            /** Model */
            model: string;
            /** Answers */
            answers?: {
                [key: string]: components["schemas"]["SystemOneAnswer"];
            };
            /** Cause */
            cause?: string | null;
            /** Causes */
            causes?: {
                [key: string]: string;
            } | null;
            usage: components["schemas"]["DecisionUsage"];
            /** Answered By */
            answered_by?: string | null;
            /** Fallback */
            fallback?: {
                [key: string]: string;
            } | null;
        };
        /** TagsResponse */
        TagsResponse: {
            /** Tags */
            tags: string[];
        };
        /**
         * ThreadMessageInput
         * @description One message being written into a thread.
         */
        ThreadMessageInput: {
            /**
             * Role
             * @enum {string}
             */
            role: "user" | "assistant";
            /** Content */
            content: string;
            /**
             * Name
             * @description Speaker label, e.g. the person's name in a multi-party transcript. Optional.
             */
            name?: string | null;
        };
        /** TopupRequest */
        TopupRequest: {
            /** Amount Usd */
            amount_usd: number;
            /**
             * Allow Duplicate
             * @default false
             */
            allow_duplicate?: boolean;
            /** Payment Method Id */
            payment_method_id?: string | null;
        };
        /** TopupResponse */
        TopupResponse: {
            /** Success */
            success: boolean;
            /** New Balance Usd */
            new_balance_usd: number;
            /** Frozen */
            frozen: boolean;
        };
        /** TranscribeResponse */
        TranscribeResponse: {
            /** Text */
            text: string;
            /** Duration Seconds */
            duration_seconds: number;
            /** Has Speakers */
            has_speakers: boolean;
            /** Speakers */
            speakers: unknown[];
            /** Utterances */
            utterances: components["schemas"]["UtteranceObject"][];
            /** Amount Charged Usd */
            amount_charged_usd: number;
        };
        /** UpdateAPIKeyRequest */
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
             * @default false
             */
            reset_spent?: boolean;
            /** Allowed Face Ids */
            allowed_face_ids?: string[] | null;
            /** Allowed Llm Models */
            allowed_llm_models?: string[] | null;
            /**
             * Clear Iam Allowlist
             * @default false
             */
            clear_iam_allowlist?: boolean;
            /**
             * Clear Llm Allowlist
             * @default false
             */
            clear_llm_allowlist?: boolean;
            /**
             * Clear Budget
             * @default false
             */
            clear_budget?: boolean;
        };
        /**
         * UpdateFaceRequest
         * @description Request to update a face.
         */
        UpdateFaceRequest: {
            /** Name */
            name?: string | null;
            /** Specialty */
            specialty?: string | null;
            /** Description */
            description?: string | null;
            /** Basic Facts */
            basic_facts?: {
                [key: string]: unknown;
            } | null;
            /** Default Tools */
            default_tools?: string[] | null;
            /** Default Model */
            default_model?: string | null;
            /** Formula */
            formula?: string | null;
            /** Profile Addendum */
            profile_addendum?: string | null;
        };
        /**
         * UpdateGroupRequest
         * @description Update request for group metadata.
         */
        UpdateGroupRequest: {
            /** Name */
            name?: string | null;
            /** Description */
            description?: string | null;
            /** Protocol */
            protocol?: string | null;
        };
        /** UpdateMeRequest */
        UpdateMeRequest: {
            /** Current Password */
            current_password: string;
            /**
             * Username
             * @description Ignored when it equals the current username; any other value is refused, a username can't be changed.
             */
            username?: string | null;
            /** Email */
            email?: string | null;
        };
        /**
         * UpdateThreadRequest
         * @description A PARTIAL update: every field is optional and only what was sent is written.
         */
        UpdateThreadRequest: {
            /** Label */
            label?: string | null;
            /** Medium */
            medium?: string | null;
        };
        /** UploadDocumentResult */
        UploadDocumentResult: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Document Id */
            document_id: string;
            /** Alias */
            alias: string;
            /** Label */
            label: string;
            /** Source */
            source: string;
            /** Version */
            version: number;
            /** Content */
            content: string;
            /** Token Count */
            token_count: number;
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /** Synced */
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
             * @default false
             */
            read_only?: boolean;
            /**
             * Perspective
             * @default first-person
             */
            perspective?: string;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Medium */
            medium?: string | null;
            /**
             * Warnings
             * @description Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /** Stall Reason */
            stall_reason?: string | null;
            /** Error Code */
            error_code?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /** Word Count */
            word_count?: number | null;
            /** Compile Min Words */
            compile_min_words?: number | null;
            /** Style */
            style?: {
                [key: string]: unknown;
            } | null;
            /**
             * Type
             * @default document
             */
            type?: string;
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
         * @description Result of a `type=thread` transcript upload.
         */
        UploadThreadResult: {
            /**
             * Rush Premium Usd
             * @description While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.
             */
            rush_premium_usd?: number | null;
            /** Thread Id */
            thread_id: string;
            /** Label */
            label: string;
            /** Alias */
            alias: string;
            /** Source */
            source: string;
            /** Messages */
            messages: components["schemas"]["CompileMessageObject"][];
            /** Message Count */
            message_count: number;
            /** Messages Archived */
            messages_archived: number;
            /** Synced */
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
            /** Token Count */
            token_count: number;
            /** Tokens Used */
            tokens_used: number;
            /** Tokens Limit */
            tokens_limit: number;
            /** Interviewer Billing Source */
            interviewer_billing_source?: string | null;
            /**
             * Read Only
             * @default false
             */
            read_only?: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Corpus Medium */
            corpus_medium?: string | null;
            /** Medium */
            medium?: string | null;
            /** Stall Reason */
            stall_reason?: string | null;
            /**
             * Finishing
             * @default false
             */
            finishing?: boolean;
            /** Current Counts */
            current_counts?: number[] | null;
            /**
             * Compilable
             * @default true
             */
            compilable?: boolean;
            /** Compile Blocked Reason */
            compile_blocked_reason?: string | null;
            /**
             * Type
             * @default thread
             */
            type?: string;
            /**
             * Warning Count
             * @default 0
             */
            warning_count?: number;
            /**
             * Warnings
             * @default []
             */
            warnings?: {
                [key: string]: unknown;
            }[];
            /**
             * Status
             * @description One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,
             *     `paused`, `failed`.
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
         * @description Response for GET /v1/billing/usage grouped query.
         */
        UsageQueryResponse: {
            /** Rows */
            rows: components["schemas"]["UsageRow"][];
            totals: components["schemas"]["UsageRow"];
        };
        /**
         * UsageRow
         * @description One row in a usage GROUP BY result.
         */
        UsageRow: {
            /** Group Key */
            group_key: string;
            /** Group Label */
            group_label: string;
            /** Input Tokens */
            input_tokens: number | null;
            /** Output Tokens */
            output_tokens: number | null;
            /** Provider Cost Usd */
            provider_cost_usd: number;
            /** Markup Usd */
            markup_usd: number;
            /** Total Cost Usd */
            total_cost_usd: number;
            /** Request Count */
            request_count: number;
        };
        /**
         * UserCard
         * @description One account, as a followers/following row renders it.
         */
        UserCard: {
            /**
             * Object
             * @default user
             */
            object?: string;
            /** Username */
            username: string;
            /** Name */
            name?: string | null;
            /** Description */
            description?: string | null;
            /** Created */
            created?: number | null;
            /** Is Following */
            is_following?: boolean | null;
        };
        /**
         * UserDetail
         * @description One account, enough to title a page.
         */
        UserDetail: {
            /**
             * Object
             * @default user
             */
            object?: string;
            /** Username */
            username: string;
            /** Name */
            name?: string | null;
            /** Description */
            description?: string | null;
            /** Created */
            created?: number | null;
            /** Is Following */
            is_following?: boolean | null;
            /**
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
        };
        /**
         * UserListResponse
         * @description A page of accounts, plus the subject's counts for the page header.
         */
        UserListResponse: {
            /**
             * Object
             * @default list
             */
            object?: string;
            /** Data */
            data: components["schemas"]["UserCard"][];
            /**
             * @default {
             *       "following": 0
             *     }
             */
            counts?: components["schemas"]["FollowCounts"];
            /** Next Cursor */
            next_cursor?: string | null;
            /**
             * Has More
             * @default false
             */
            has_more?: boolean;
        };
        /** UserPreferencesPatchRequest */
        UserPreferencesPatchRequest: {
            /** Api Fallback */
            api_fallback?: boolean | null;
            /** Default Model */
            default_model?: string | null;
            /** Auto Style */
            auto_style?: string | null;
            /** Auto Style Thresholds */
            auto_style_thresholds?: {
                [key: string]: number | null;
            } | null;
        };
        /** UserPreferencesResponse */
        UserPreferencesResponse: {
            /** Api Fallback */
            api_fallback: boolean;
            /** Default Model */
            default_model?: string | null;
            /**
             * Auto Style
             * @default false
             */
            auto_style?: boolean;
            /** Auto Style Setting */
            auto_style_setting?: string | null;
            /**
             * Auto Style Thresholds
             * @default {}
             */
            auto_style_thresholds?: {
                [key: string]: number;
            };
        };
        /** UtteranceObject */
        UtteranceObject: {
            /** Speaker */
            speaker: string;
            /** Text */
            text: string;
        };
        /** ValidationError */
        ValidationError: {
            /** Location */
            loc: (string | number)[];
            /** Message */
            msg: string;
            /** Error Type */
            type: string;
            /** Input */
            input?: unknown;
            /** Context */
            ctx?: Record<string, never>;
        };
        /** VersionInfo */
        VersionInfo: {
            /** Version */
            version: number;
            /** Medium */
            medium?: string | null;
            /** Active */
            active: boolean;
            /**
             * Can Revert
             * @default false
             */
            can_revert?: boolean;
            /** Model */
            model?: string | null;
            /** Created At */
            created_at?: string | null;
            /** Sources Printed */
            sources_printed?: number | null;
            /** Job Id */
            job_id?: string | null;
        };
        /** VersionsResponse */
        VersionsResponse: {
            /** Self Face */
            self_face: string;
            /** Versions */
            versions: components["schemas"]["VersionInfo"][];
        };
        /**
         * DecisionQuestion
         * @description One question. `criteria` by type, as Jev takes it:
         *     noul   optional {"true":.., "false":..};
         *     choice {option: description or null}, 2 to 255 options;
         *     score  [level descriptions] in order, 2 to 10 levels.
         */
        DecisionQuestion: {
            /**
             * Type
             * @enum {string}
             */
            type: "noul" | "choice" | "score";
            /** Instructions */
            instructions: string | {
                [key: string]: unknown;
            } | unknown[];
            /**
             * Criteria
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
         * @description TypeSafe Jev's System One request, at POST /v1/systemone. `model` is
         *     `@<owner>~<face>:maestro-1/<decision model>` (a composite `(@you~a | @you~b):maestro-1/<dm>` too), a decision
         *     model alone (jev-latest, clef, clef-flash), or `@<owner>~<face>:maestro-1` (the face's cause alone,
         *     no questions). With a face, `state` is the turn the face
         *     is responding to.
         */
        DecisionsRequest: {
            /** Model */
            model: string;
            /** State */
            state: string | {
                [key: string]: unknown;
            } | unknown[];
            /** Questions */
            questions?: {
                [key: string]: components["schemas"]["DecisionQuestion"];
            };
        };
        /** OpenAIChoiceOption */
        OpenAIChoiceOption: {
            /** Value */
            value: string;
            /**
             * Description
             * @default null
             */
            description?: string | null;
        };
        /**
         * OpenAIDecisionQuestion
         * @description `choices` goes with a choice question and `levels` (lowest first) with a score; a yes/no
         *     question takes neither.
         */
        OpenAIDecisionQuestion: {
            /**
             * Type
             * @enum {string}
             */
            type: "predicate" | "choice" | "score";
            /** Name */
            name: string;
            /** Instructions */
            instructions: string | components["schemas"]["OpenAIInputText"][];
            /**
             * Choices
             * @default null
             */
            choices?: components["schemas"]["OpenAIChoiceOption"][] | null;
            /**
             * Levels
             * @default null
             */
            levels?: components["schemas"]["OpenAIScoreLevel"][] | null;
        };
        /** OpenAIInputMessage */
        OpenAIInputMessage: {
            /**
             * Role
             * @default user
             * @constant
             */
            role?: "user";
            /** Content */
            content: string | components["schemas"]["OpenAIInputText"][];
        };
        /** OpenAIInputText */
        OpenAIInputText: {
            /**
             * Type
             * @constant
             */
            type: "input_text";
            /** Text */
            text: string;
        };
        /** OpenAIScoreLevel */
        OpenAIScoreLevel: {
            /** Label */
            label: string;
            /**
             * Description
             * @default null
             */
            description?: string | null;
        };
        /**
         * OpenAIDecisionsRequest
         * @description OpenAI's Decisions request, at POST /v1/decisions. `model` is
         *     `@<owner>~<face>:maestro-1/<decision model>` (a composite `(@you~a | @you~b):maestro-1/<dm>` too), a decision
         *     model alone, or `@<owner>~<face>:maestro-1` (the face's cause alone, no questions). An image anywhere
         *     (`input_image` in `input`, in a question's `instructions` or in a tool's output) is refused
         *     with a 422 for now, on every decision model: it is never dropped.
         */
        OpenAIDecisionsRequest: {
            /** Model */
            model: string;
            /** Input */
            input: string | (components["schemas"]["OpenAIInputMessage"] | {
                [key: string]: unknown;
            })[];
            /** Questions */
            questions?: (components["schemas"]["OpenAIDecisionQuestion"] | {
                [key: string]: unknown;
            })[];
            /**
             * Prompt Cache Key
             * @description gpt-6-luna only: passed to OpenAI
             * @default null
             */
            prompt_cache_key?: string | null;
            /**
             * Prompt Cache Options
             * @description gpt-6-luna only: passed to OpenAI
             * @default null
             */
            prompt_cache_options?: {
                [key: string]: unknown;
            } | null;
            /**
             * Safety Identifier
             * @description gpt-6-luna only: passed to OpenAI
             * @default null
             */
            safety_identifier?: string | null;
        };
        /**
         * ChoicesRequest
         * @description `model` is the upstream model whose options these are: a face, or a composite of
         *     faces, and the maestro that steers it, `@head~socrates:maestro-1` or
         *     `(@head~socrates | @head~turing):maestro-1-fast` (operators | & - ^). After a `/`, only the decoder `choices`: on /v1/choices our model generates
         *     the answer, and the reply's `model` echoes the string as sent. A call with no face
         *     (`maestro-1`, `maestro-1-fast`, either with `/choices`) runs as `@seed` and echoes it. `view`, `version` and a bare face as `model` are removed (422).
         */
        ChoicesRequest: {
            /** Model */
            model: string;
            /**
             * State
             * @default null
             */
            state?: string | {
                [key: string]: unknown;
            } | unknown[] | null;
            /**
             * State Id
             * @default null
             */
            state_id?: string | null;
            /**
             * Instructions
             * @default null
             */
            instructions?: string | {
                [key: string]: unknown;
            } | unknown[] | null;
            /**
             * Max Choices
             * @default 8
             */
            max_choices?: number;
            /**
             * Hint
             * @default null
             */
            hint?: {
                [key: string]: string | {
                    [key: string]: unknown;
                } | unknown[] | null;
            } | null;
            /**
             * Depends On
             * @default null
             */
            depends_on?: string[] | null;
            /**
             * Into
             * @default null
             */
            into?: string | null;
            /**
             * Kind
             * @default null
             */
            kind?: string | null;
            /**
             * Premise
             * @default null
             */
            premise?: string | null;
        };
        /** @description Options the caller already holds, written into a state under the premise `into` as its candidates or sub-goals. No face is called. */
        ChoicesOptionsRequest: {
            /** @description The state to write into. */
            state_id: string;
            /** @description The premise these options are for. */
            into: string;
            /**
             * @description or: alternatives, one settles it; and: sub-goals that must all hold.
             * @default or
             * @enum {string}
             */
            kind?: "or" | "and";
            options: {
                name: string;
                description?: string;
            }[];
            /** @description The writer, which a claim names. */
            as?: string;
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
    get_account_state_v1_account_state_get: {
        parameters: {
            query?: never;
            header?: {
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
                confirm: string;
                cancel_subscription?: boolean;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                /** @description Optional enrichment fields to include on each face item. Repeatable or comma-separated. Recognized values: 'tags', 'groups', 'profile', 'sharing', 'avatar'. 'avatar' populates `avatar_status` and `avatar_uploaded` (`avatar_status` is one of 'none', 'current' or 'stale'), so a client can show a refresh affordance without a request per face. It is opt-in because deciding it reads the compiled-profile rows, which a bare listing does not fetch. 'sharing' populates `shared_with`, which is otherwise present but always empty on this route: it is the only way to see who a face is shared with in a listing. 'owner_follow' populates `owner_followed` (whether YOU follow each row's owner), so a wall of badges can style a Follow button per creator without fetching your whole following list first. Null on your own faces. 'owner_avatar' populates `owner_avatar`: whether the row's owner's `me` face has a REAL picture rather than the placeholder, so a badge fetches /v1/faces/{owned_by}:me/avatar only for the creators who have one and draws the placeholder locally for the rest. Unknown values are silently ignored. The face description is always included; tags, groups, and the compiled-profile fields (component_counts, compile_tokens_synced, last_synced_at) are populated only when requested here, and returned as null otherwise. */
                include?: string[] | null;
                /** @description Maximum faces to return. Pair with `cursor` to page. */
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. Omit for the first page; keep going while `next_cursor` is present. */
                cursor?: string | null;
                /** @description Text search over alias, name and description. Matches a substring anywhere, not a prefix, and is case-insensitive. */
                q?: string | null;
                /** @description A task or question, in plain words. Ranks the faces by how well their `specialty` and `description` (the face's "use me for" line) fit it, best first, and gives each a `fit` from 0 to 1. It ranks and never filters, so every face that the other parameters let through comes back. Implies `sort=fit`; `order=asc` reads worst fit first. */
                for?: string | null;
                /** @description `created` (default, unchanged), `alias`, `relevance` (needs `q`), `usage` or `fit` (needs `for`, which sets it). Every ordering breaks ties on alias, then uid, so paging cannot skip or repeat a face. */
                sort?: string;
                /** @description Which way to read `sort`. Omit it for the field's own direction, which is what every ordering did before this existed: `created` newest first, `usage` most used first, `relevance` best match first, `alias` A to Z. So `?sort=usage&order=asc` is least-used and `?sort=alias&order=desc` is Z to A. The tiebreak is never reversed. */
                order?: string | null;
                /** @description ISO-8601 timestamp. Return only faces whose `updated_at` is newer: created, renamed, published, locked, compiled, decompiled or re-avatared. Pass back the largest `updated_at` you hold to refetch only what moved. */
                since?: string | null;
                /** @description Also include faces published system-wide by other users. Each such item has published=true and a chat handle of <owned_by>:<alias>. Defaults to false (owned faces only; no breaking change). */
                include_published?: boolean;
                /** @description Also include faces other users have shared with you specifically, either by naming your account, or by putting the face on the roster of a workspace you actively belong to. Each such item carries `via` saying which of those applies (a face reachable both ways appears ONCE with both). Independent of include_published, which covers faces open to everyone. Defaults to false. */
                include_shared?: boolean;
                /** @description Allowlist: restrict published results to these owner usernames (repeatable). Mutually exclusive with not_from_users. */
                from_users?: string[] | null;
                /** @description Blocklist: exclude these owner usernames from published results (repeatable). Mutually exclusive with from_users. */
                not_from_users?: string[] | null;
                /** @description Filter to faces owned by these accounts (repeatable for OR / union, the same shape as ?group_id=). Case-insensitive. ANDs with every other filter: ?owner=head&q=engine&sort=usage means what it reads as. An unknown username is an empty page, not a 404: a creator with nothing published and a creator who does not exist look the same from here (GET /v1/users/{username} tells them apart). NARROWS what you can already see and never widens it, so pair it with include_published=true to read someone else's wall. */
                owner?: string[] | null;
                /** @description Restrict to faces owned by accounts you follow. IMPLIES include_published=true, because the faces of people you follow are reachable only as published ones; without that it would always return an empty page, which is the sort of answer a client cannot tell from a mistake of its own. Combines with ?owner= as an intersection. Following nobody returns an empty page, never the whole corpus. */
                following?: boolean;
            };
            header?: {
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
                /** @description Comma-separated list of owned face usernames (min 2) */
                faces: string;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                /** @description `own` (default, unchanged) searches your own faces. `published` searches the published corpus; use it with `owner` to name a query face you do not own. */
                scope?: string;
                /** @description The account that owns the QUERY face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates/neighbors` and `/v1/faces/socrates/neighbors?owner=head` are one request. Sending both and disagreeing is a 422. This scopes the QUERY face only; `scope` decides what is searched. The resolved owner comes back as `owned_by` on the response, so a bare alias can be checked. */
                owner?: string | null;
                /** @description Enrichment on each neighbour, same vocabulary as the list: 'profile', 'avatar', 'usage', 'owner_follow'. `name`, `specialty`, `description` and `owned_by` always come back, because a bare alias is not enough to draw or open a result. */
                include?: string[] | null;
                /** @description What to compare on. The only accepted value is `face`, the overall score, which is also the default. */
                component?: string;
                /** @description Search direction */
                direction?: string;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                /**
                 * @deprecated
                 * @description Removed: use `medium`. Sending this is refused rather than ignored, because ignoring it would delete the WHOLE corpus.
                 */
                kind?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                format?: string;
                /** @description Dot grid: sm=32, md=64, lg=128 across. Coarser sizes are exact box averages of the stored grid, so they are what capture would have produced at that size. */
                size?: string;
                /** @description Render width in pixels. Defaults to 9 per dot, which is what the halftone needs to reach its darkest tone. */
                width?: number | null;
                /** @description The account that owns the face, when it is not you. The same thing as the `<owner>:<alias>` handle in the path: `/v1/faces/head:socrates` and `/v1/faces/socrates?owner=head` are one request. Sending both and disagreeing is a 422. Without either, a bare alias means YOUR face of that name if you have one, and an alias is unique per owner, so `me` and any popular name collide across accounts. */
                owner?: string | null;
                /** @description `uploaded` serves the owner's uploaded picture when there is one and falls back to the generated avatar when there is not. `organic` (default) always serves the generated one. The response says which you got, in X-Avatar-Source: `organic`, `uploaded`, or `default` when the face has no picture at all and the placeholder was served. */
                prefer?: string;
            };
            header?: {
                "If-None-Match"?: string | null;
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_face_avatar_v1_faces__face_id__avatar_upload_put"];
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
    upload_face_avatar_v1_faces__face_id__avatar_upload_put_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_face_avatar_v1_faces__face_id__avatar_upload_put"];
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
    transcribe_face_file_v1_faces__face_id__transcribe_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_transcribe_face_file_v1_faces__face_id__transcribe_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TranscribeResponse"];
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
                perspective?: string;
                face_speaker?: string | null;
                emails_per_thread?: number;
                /** @description Messages per thread. The neutral spelling of `emails_per_thread`; wins when both are sent. */
                per_thread?: number | null;
                /** @description corpus uploads: all-or-nothing (422 on any invalid message) instead of the default skip-and-report */
                strict?: boolean;
                /** @description type=document only: what the uploaded file IS (email, essay, conversation,...) */
                medium?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_face_source_file_v1_faces__face_id__upload_post"];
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
    import_face_source_url_v1_faces__face_id__import_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                face_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ImportRequest"];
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
                /** @description Only models of these kinds: one of `upstream` (the maestros), `chat`, `image`, `transcription`, `decision`, `compile`, or a comma-separated list of them (e.g. `upstream,chat`); `all` for every kind. Omitted: `upstream` and `chat`. */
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
    list_compile_document_status_v1_compile_documents_status_get: {
        parameters: {
            query?: {
                /** @description Filter by face alias */
                alias?: string | null;
            };
            header?: {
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
                /** @description Widens an UNFILTERED listing to include threads attached to a face's hidden style face. It does not gate uploads as such: measured on a live account, the unfiltered listing already returns threads whose `source` is `compile_upload` without this flag, and an `?alias=`-filtered listing returns that face's uploads without it too. Setting it changes only which FACES are traversed, not which SOURCES are shown. */
                include_uploads?: boolean;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                /** @description Grouping dimension: api_key_id | model_iam_id | llm_model | model_username | date */
                group_by?: string;
                /** @description Filter by API key UUID */
                api_key_id?: string | null;
                /** @description Filter by model IAM username */
                model_username?: string | null;
                /** @description Filter by model IAM UUID */
                model_iam_id?: string | null;
                /** @description Filter by model id, as `group_by=llm_model` reports it */
                llm_model?: string | null;
                /** @description Start date (ISO format, inclusive) */
                from_date?: string | null;
                /** @description End date (ISO format, inclusive) */
                to_date?: string | null;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                /** @description Client source (e.g. 'cli'): appended to Stripe success URL */
                source?: string | null;
            };
            header?: {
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
    _responses_route_v1_responses_post: {
        parameters: {
            query?: never;
            header?: {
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
    create_group_v1_groups_post: {
        parameters: {
            query?: never;
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
    remove_group_member_v1_groups__group_id__members__iam_id__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                group_id: string;
                iam_id: string;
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
    list_tags_v1_iam__iam_id__tags_get: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                iam_id: string;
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
    set_tags_v1_iam__iam_id__tags_put: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                iam_id: string;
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
    add_tags_v1_iam__iam_id__tags_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                iam_id: string;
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
    remove_tag_v1_iam__iam_id__tags__tag__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                iam_id: string;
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
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. */
                cursor?: string | null;
            };
            header?: {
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
                limit?: number;
                /** @description The `next_cursor` from a previous response, verbatim. */
                cursor?: string | null;
            };
            header?: {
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
    start_device_auth_v1_oauth_openai_device_start_post: {
        parameters: {
            query?: never;
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                self_face: string;
                limit?: number;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
                authorization?: string | null;
            };
            path: {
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
                limit?: number;
                self_face?: string | null;
            };
            header?: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
                run_id: string;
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path: {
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
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChoicesRequest"] | components["schemas"]["ChoicesOptionsRequest"];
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
    causes_v1_causes_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Always: /v1/causes is removed. Use /v1/decisions or /v1/choices. Nothing is charged. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    create_session_v1_sessions_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    get_session_v1_sessions__session_id__get: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                session_id: string;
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
    close_session_v1_sessions__session_id__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                session_id: string;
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
    compact_session_v1_sessions__session_id__compact_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                session_id: string;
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
    list_states_v1_conversations_get: {
        parameters: {
            query?: {
                limit?: number;
                after?: string | null;
                q?: string | null;
            };
            header?: {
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
    create_conversation_v1_conversations_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    list_states_v1_states_get: {
        parameters: {
            query?: {
                limit?: number;
                after?: string | null;
                q?: string | null;
            };
            header?: {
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
    create_conversation_v1_states_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    get_conversation_v1_states__conversation_id__get: {
        parameters: {
            query?: {
                version?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    close_conversation_v1_states__conversation_id__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    update_conversation_v1_states__conversation_id__patch: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    fork_state_v1_states__conversation_id__fork_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    get_conversation_v1_conversations__conversation_id__get: {
        parameters: {
            query?: {
                version?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    close_conversation_v1_conversations__conversation_id__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    list_items_v1_conversations__conversation_id__items_get: {
        parameters: {
            query?: {
                after?: string | null;
                limit?: number;
                order?: string;
                format?: string;
                version?: string | null;
                synopsis?: string | null;
                since?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    add_items_v1_conversations__conversation_id__items_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    list_items_v1_states__conversation_id__items_get: {
        parameters: {
            query?: {
                after?: string | null;
                limit?: number;
                order?: string;
                format?: string;
                version?: string | null;
                synopsis?: string | null;
                since?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    add_items_v1_states__conversation_id__items_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    state_synopsis_v1_states__conversation_id__synopsis_get: {
        parameters: {
            query?: {
                since?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    claim_item_v1_states__conversation_id__claims_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    release_claim_v1_states__conversation_id__claims__claim_id__delete: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
                claim_id: string;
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
    compact_conversation_v1_conversations__conversation_id__compact_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    compact_conversation_v1_states__conversation_id__compact_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    premise_add_v1_states__conversation_id__premises_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The premise key: plain text, 1 to 120 characters. */
                    key: string;
                    /** @description Its value: any JSON. */
                    value: unknown;
                    description?: string;
                    /**
                     * @description goal or test; none is a fact. `wanted` is accepted as an older name for goal.
                     * @enum {string}
                     */
                    role?: "goal" | "test" | "wanted";
                    /** @enum {string} */
                    origin?: "human" | "agent" | "tool" | "web";
                    /** @enum {string} */
                    status?: "stated" | "verified" | "assumed" | "unresolved" | "invalidated" | "chosen" | "pruned" | "retracted";
                    /** @description A parent's key: this premise is a sub-goal of it (the parent needs all its AND children). */
                    and?: string;
                    /** @description A parent's key: this premise is a candidate for it (one proved candidate settles it). */
                    or?: string;
                    /** @description The keys of the inputs it reads (support, not refinement). */
                    on?: string[];
                    /** @description What it waits on: human, environment, a test's key, or none. */
                    await?: string;
                    /** @description The human's words, stored once and linked. */
                    said?: string;
                    /** @description The writer, which a claim names. */
                    as?: string;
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
    premise_delete_v1_states__conversation_id__premises_delete: {
        parameters: {
            query: {
                key: string;
                as?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    premise_edit_v1_states__conversation_id__premises_patch: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The premise to change. */
                    key: string;
                    /** @description A new value: any JSON. A goal's new value sets its refinement back to incomplete. */
                    value?: unknown;
                    /** @description A new key: renames it; its edges, claims and messages follow. */
                    to?: string;
                    /** @enum {string} */
                    status?: "stated" | "verified" | "assumed" | "unresolved" | "invalidated" | "chosen" | "pruned" | "retracted";
                    description?: string;
                    /** @description What it waits on: human, environment, a test's key, or none. */
                    await?: string;
                    /** @description A message linked to it. */
                    note?: string;
                    /** @description A test's run: a message linked to the test. */
                    evidence?: string;
                    /** @description With a test's status: the candidate it ran on. */
                    tested?: string;
                    /** @description Replaces its inputs. */
                    on?: string[];
                    /**
                     * @description What the refine loop records: an AND premise marked incomplete is never proved.
                     * @enum {string|null}
                     */
                    refinement?: "complete" | "incomplete" | null;
                    /**
                     * @description Which path set the refinement; without it, it was set by hand.
                     * @enum {string}
                     */
                    refined_by?: "refine" | "choices";
                    /** @description The human's words, stored once and linked. */
                    said?: string;
                    /** @description The writer, which a claim names. */
                    as?: string;
                    /**
                     * @description Switches every child of this premise to that operator at once.
                     * @enum {string}
                     */
                    op?: "and" | "or";
                    /** @description A parent's key: moves this premise there, off whatever parent it had, as a sub-goal. */
                    and?: string;
                    /** @description A parent's key: moves this premise there, off whatever parent it had, as a candidate. */
                    or?: string;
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
    note_v1_states__conversation_id__note_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    claim_v1_states__conversation_id__claim_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    release_v1_states__conversation_id__release_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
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
    release_session_v1_states__conversation_id__release_session_post: {
        parameters: {
            query?: never;
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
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
    state_get_v1_states__conversation_id__proof_get: {
        parameters: {
            query?: {
                query?: string | null;
                all?: boolean;
                format?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
    premise_get_v1_states__conversation_id__premise_get: {
        parameters: {
            query: {
                key: string;
                depth?: number | null;
                up?: boolean;
                query?: string | null;
                all?: boolean;
                format?: string | null;
            };
            header?: {
                authorization?: string | null;
            };
            path: {
                conversation_id: string;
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
}
