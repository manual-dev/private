# SurrealDB v4.0.2 Full Audit & Cleanup Plan

This audit reviews the pulled SurrealDB refactor across `src/framework/`, `src/app/lib/`, `src/app/tables/` (47 `.surql` files), `src/app/views/`, and `scripts/`, verified live against **SurrealDB v4.0.2** (isolated in-memory instances on ports `18005`–`18007`) and the running server on `http://127.0.0.1:3000`.

No application code or database data was modified during this audit.

---

## Executive Summary

### What actually improved (keep this)
- **Clean framework boundary:** `asRoot`, `withSurrealAuth`, and `runAsCurrentUser` are **0** across `src/`. `system-db.ts` is isolated to `bootstrap.ts`, `scripts/reset-db.ts`, `scripts/bootstrap.sh`, and `seed.ts`.
- **Single-WebSocket multiplexing:** `src/framework/database.ts` opens one process-owned WebSocket with zero root credentials, a shared guest `SurrealSession`, and a lazy per-request authenticated `SurrealSession` closed in `finally` (`src/framework/http.ts`).
- **Caddy proxy closed:** `/_db/*` is gone from `Caddyfile`.
- **Clean schema apply:** All **47** `.surql` files in `src/app/tables/` apply cleanly on a fresh DB in `bootstrap.ts` order (forward refs in `00_access.surql` resolve cleanly).
- **Cruft mostly eliminated:** `FETCH` in views = **0**, `JSON.parse(` in `src/app/` = **2**, `type::record` = **1**, `jsonify` callers = **0**.
- **Verified working in SurrealDB v4.0.2:**
  - `SIGNUP` with invite code atomically increments `admin_invite.uses` and returns a JWT; `invite_code: undefined` also works.
  - `DEFINE EVENT` triggers (`voted_created`, `attends_going_sync`, `forum_reply_created`) execute with elevated privileges even when triggered by a non-owner `$auth` user.
  - `admin_invite` and `notification` reads are blocked for guests; draft `blog_post` rows are hidden from guests; `user.email` and `user.password_hash` are hidden from guests; `is_admin` self-escalation is blocked.
  - `SELECT out FROM read_state WHERE in = $auth.id` returns `[]` cleanly for guests (no sentinel ID needed).

### Why the app still feels broken / hacky (and currently returns `403`)
1. **Live server outage right now:** A stale `surreal` process (PID `767`, started before `--allow-guests` was added to `process-compose.yaml`) is holding port `8004`, so **every DB-backed route (`/`, `/forum`, `/chat`, `/social`, `/hangouts`, `/marketplace`, `/events`, `/wiki`, `/login`) currently returns `403 Forbidden`** (`Anonymous access not allowed`). Only `/themes` returns `200`. Stale `caddy`/`bun`/`bootstrap` orphan processes are also still alive.
2. **Broken auth & fake revocation:** `fn::change_password` **always fails** (even with the correct password), regular users can **directly overwrite `password_hash`, `email`, `token_version`, and `completed`**, suspended users **keep writing with old 30-day JWTs**, and `Admin/Sessions` + `token_version` revocation are completely **fake/unwired**.
3. **Widespread permission holes:** Almost no table checks `author = $auth.id` on `CREATE` or `$auth.status = 'active'` on writes; private DMs are world-readable by guests; users can self-join DMs as `owner`, delete tags off others' posts, spoof admin notifications, and self-accept their own marketplace offers.
4. **Silently broken user features:** Non-owner writes to embedded `FLEXIBLE` arrays (`marketplace_listing.qa`, `event.qa`, `hangout_room.queue`, `hangout_room.moments`) are blocked by owner-only `UPDATE` permissions and silently return `[]`.
5. **Massive missed SurrealDB v4 power & unnecessary app work:** **0** `FULLTEXT` indexes, **0** `REFERENCE ON DELETE` constraints, **22** `FLEXIBLE` JSON blobs, **148** uncached `getCurrentUser()` calls across `src/app/`, **19** `__guest__`/`__none__` sentinel hacks, **27** `Date.now()` ID generators, `SELECT *` loading entire tables into JS for filtering/sorting/search, and **48** leftover `AccountMock/` files.

---

## P0 — Immediate Runtime & Critical Security Bugs (Proven Live)

### P0.1 Stale `surreal` PID without `--allow-guests` breaks every DB route (`403 Forbidden`)
- **Live check:**
  - `GET /`, `/forum`, `/chat`, `/social`, `/hangouts`, `/marketplace`, `/events`, `/wiki`, `/login` → **`403 Forbidden`** (`~5–15ms`).
  - `GET /themes` → **`200`** (`27ms`).
  - `ps aux` shows PID `767` running `./bin/surreal start --bind 127.0.0.1:8004 --user root --pass root --log warn surrealkv:///app/applet/data/surreal/db` (missing `--allow-guests` even though `process-compose.yaml` has it), plus orphaned `caddy`/`bun`/`bootstrap` processes (PIDs `768`, `845`, `959`, `1093`, `6785`, `6972`, `58209`, `58384`).
  - Direct `POST http://127.0.0.1:8004/sql` returns `{"code":403,"information":"Anonymous access not allowed: Not enough permissions to perform this action"}`.
- **Fix:** Cleanly stop stale processes so `process-compose` owns a single `surreal` instance with `--allow-guests` (and add a startup check/preflight for port `8004` so a stale binary can never mask config changes).

### P0.2 `fn::change_password` is 100% broken (`00_access.surql:114–130`, `core/user.surql:11–13`)
- **Bug:** `password_hash` has `PERMISSIONS FOR select NONE`. Inside `fn::change_password`, SurrealDB v4 still enforces caller field permissions (even with `PERMISSIONS FULL`), so `SELECT VALUE password_hash FROM ONLY $auth.id` returns `NONE`.
- **Live proof:** Calling `fn::change_password('password123', 'newpass12345')` as authenticated Alice returned:
  ```
  ThrownError: An error occurred: Current password is incorrect.
  ```
- **Fix:**
  1. Lock `user.password_hash` to `PERMISSIONS FOR select, create, update NONE` (or move credentials to a dedicated `user_credential` table with `PERMISSIONS NONE`).
  2. In `updateUserPassword`, verify the current password via `surrealSignIn` (zero root access needed), then update the hash via a narrowly scoped server-only helper (or `DEFINE ACCESS` flow) — never expose `password_hash` to user sessions.

### P0.3 Users can directly overwrite `password_hash`, `email`, `token_version`, `completed` (`core/user.surql:8–52`)
- **Bug:** Only `role`, `verified`, `is_admin`, and `status` have `FOR create, update WHERE $auth.is_admin = true`.
  - `password_hash` (line 11): only `FOR select NONE` — **writable by any user.**
  - `email` (line 8): only `FOR select` restricted — **writable by any user without password/verification.**
  - `token_version` (line 51), `completed` (line 28), `joined` (line 25), `created_at` (line 52): **all writable by the user.**
- **Live proof:**
  - Alice ran `UPDATE $auth.id SET password_hash = crypto::argon2::generate("hacked12345")` → **immediately signed in with `"hacked12345"`.**
  - Alice ran `UPDATE $auth.id SET email = "spoof@evil.com", token_version = 999, completed = 9999` → **all persisted.**
- **Fix:** Add explicit `FOR create, update WHERE $auth.is_admin = true` (or `NONE` where appropriate) on `password_hash`, `email` (until verified change flow exists), `token_version`, `completed`, `response_time`, `joined`, `created_at`, and `last_seen_at` (server-controlled).

### P0.4 `token_version`, session revocation, and suspension are 100% FAKE
- **Where:** `00_access.surql:104–110`, `core/user.surql:51`, `src/app/lib/auth.ts:319,323–329`, `src/app/views/Admin/Users/api.ts:355–474,520–526`, `src/app/views/Admin/Sessions/api.ts:7–124`.
- **Live proof:**
  1. Decoded JWT payload is strictly `{ iat, nbf, exp, iss, jti, NS, DB, AC, ID }` — **no `token_version`, no session ID.**
  2. After setting `user:alice.status = 'suspended'` and `token_version += 1`, Alice's old JWT **still created `forum_thread:t_susp`!** Because write permissions only check `$auth.id != NONE`, never `$auth.status = 'active'`.
  3. `Admin/Sessions/api.ts` is a stub: `listSessions()` always returns `[]`, and all 3 actions log misleading audit entries (`Cleared 0 expired sessions.`, `Signed out 0 other sessions.`).
  4. `Admin/Users/api.ts:439–474` (`revokeSingleMemberSessionAction`) logs `'Ended a signed-in session'` and returns `'Session ended.'` **without touching the DB.**
  5. `auth.ts:319` hardcodes `activeSessions: 1`.
  6. `workspace.ts` exposes `session_ttl_days` and `max_sessions_per_user`, both completely ignored (`DURATION FOR TOKEN 30d` is hardcoded).
- **Fix (SurrealDB v4 native — verified working on v4.0.2):**
  - SurrealDB v4.0.2 supports **`DEFINE ACCESS ... WITH REFRESH`** AND **`DEFINE ACCESS ... AUTHENTICATE { ... }`** (verified live).
  - Add an `auth_session` table (`PERMISSIONS NONE` or admin-read-only): `user`, `token_version`, `revoked_at`, `created_at`, `expires_at`, `user_agent`/`label`.
  - Check `status = 'active'` AND `token_version` / non-revoked session inside `AUTHENTICATE { ... }` (and also add `$auth.status = 'active'` to write permissions as defense-in-depth).
  - Then `Admin/Sessions`, `revokeOtherSessions`, suspend-signout, and password-reset-signout become **100% real** with zero app-side guesswork.

### P0.5 Author impersonation on `CREATE` across content tables
- **Bug:** Almost every content table checks `FOR create WHERE $auth.id != NONE` without checking `author = $auth.id` (or `host = $auth.id` / `seller = $auth.id`).
- **Affected files:** `forum_thread.surql`, `forum_reply.surql`, `blog_post.surql`, `blog_comment.surql`, `social_post.surql`, `social_reply.surql`, `chat_message.surql`, `hangout_message.surql`, `hangout_room.surql`, `event.surql`, `marketplace_listing.surql`, `marketplace_wanted.surql`, `wiki_page.surql`, `wiki_revision.surql`.
- **Live proof:** Alice created `forum_thread:t_fake` with `author: user:bob` — **succeeded.**
- **Also missing on `FOR update`:** Authors can overwrite `votes`, `likes`, `reposts`, `reply_count`, `comment_count`, `views`, `pinned`, `locked`, `solved`, and `author` on their own records (e.g. `UPDATE forum_thread:mine SET votes = 999999, pinned = true, author = user:admin`).
- **Fix:**
  - Enforce `FOR create WHERE $auth.status = 'active' AND author = $auth.id` (or `host`/`seller`/`owner` matching the table; verified working in v4.0.2).
  - Use `VALUE $auth.id READONLY` or `FOR update WHERE $auth.is_admin = true` on `author`, counters (`votes`, `likes`, `reply_count`, `comment_count`, `going_count`, `views`), and moderation flags (`pinned`, `locked`, `solved`).

### P0.6 Private DMs and channels are world-readable by guests and hijackable by any user
- **`chat/chat_channel.surql:3–4`:** `FOR select FULL` and `FOR create, update WHERE $auth.id != NONE`.
  - **Live proof (with `--allow-guests`):** Guest read `chat_channel:dm1` (`{ kind: "dm", name: "Secret DM" }`).
- **`chat/chat_message.surql:3`:** `FOR select FULL` — all DM and private channel messages are world-readable.
- **`relations/member_of.surql:4`:** `FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true`.
  - **Live proof:** Alice ran `RELATE user:alice->member_of->chat_channel:dm1 SET role = "owner"` — **succeeded!**
- **Fix:**
  - Restrict `chat_channel` `FOR select` to `kind IN ['channel', 'public'] OR $auth.id IN <-member_of<-user OR $auth.is_admin = true`.
  - Restrict `chat_message` `FOR select` to matching channel visibility.
  - Restrict `member_of` `FOR create` so users can only self-join public channels with `role = 'member'`; private/DM membership requires channel owner/admin; `role` `FOR update` requires owner/admin.

### P0.7 Spoofed notifications, tag vandalism, and self-accepted marketplace offers
- **`core/notification.surql:4`:** `FOR create WHERE $auth.id != NONE` (no `actor = $auth.id`, no `kind`/`href` restrictions).
  - **Live proof:** Alice created a notification for Bob with `actor: user:admin1`, `kind: 'security'`, `href: 'https://evil.example'`.
- **`relations/tagged.surql:6`:** `FOR create, delete WHERE $auth.id != NONE`.
  - **Live proof:** Alice deleted `tag:rust` off Bob's `forum_thread:t1`.
- **`relations/offered.surql:4–5`:** `FOR create WHERE in = $auth.id` (doesn't require `status = 'pending'`); `FOR update WHERE in = $auth.id OR out.seller = $auth.id` (buyer can set `status = 'accepted'`; seller can alter `amount`).
  - **Live proof:** Alice created an offer on Bob's listing with `amount: 1, status: 'accepted'` — **succeeded!**
- **Same flaw on:**
  - `core/tag.surql:4`: any user can rename/delete global tags.
  - `core/upload.surql:4`: any user can update/delete another user's `upload` record (`owner` unchecked).
  - `forum_poll.surql:4`, `chat_poll.surql:4`, `social_poll.surql:4`, `hangout_poll.surql:4`: any user can edit any poll's `question` and `options`.
  - `relations/replied_to.surql:6`, `relations/mentions.surql:6`, `relations/links_to.surql:4`: any user can attach/delete edges on other users' records.
  - `wiki_page.surql:4`: intentional for wiki collaboration, **but** no `FOR update` lock on `author` or `is_custom`.
- **Fix:** Generate notifications from `DEFINE EVENT` triggers (or server-side rules with `actor = $auth.id` + safe relative `href` `ASSERT`), check ownership on `in` for `tagged`/`replied_to`/`mentions`/`links_to`/`upload`, restrict `tag` writes to admins, and add field-level `PERMISSIONS` on `offered` (`amount`/`message` buyer-only while pending; `status = 'accepted'|'declined'` seller-only; `status = 'withdrawn'` buyer-only).

### P0.8 Unvalidated `$id` and `$avatar` in `00_access.surql:65,72`
- **Live proof:** Direct `SIGNUP` with `id: "a;b c/../x"` and `avatar: "javascript:alert(1)"` succeeded and created `user:⟨a;b c/../x⟩` with `avatar: "javascript:alert(1)"`.
- **Fix:** Assert handle/id format (`string::is_alphanum` / regex) and `http(s)`-or-relative-path URL format directly inside `DEFINE ACCESS ... SIGNUP` AND on `user.avatar`/`user.banner`/`user.website`/`notification.href`/`blog_post.image` fields.

### P0.9 Silent data corruption on `DELETE` (zero `REFERENCE ON DELETE` constraints)
- **Live proof:**
  - `DELETE user:bob` succeeded silently and left `forum_thread:t1.author` pointing to a nonexistent `user:bob` (so the `catch` in `Admin/Users/api.ts:605` never fires!).
  - `DELETE forum_thread:t1` left `forum_reply` orphaned (`replyCount: [1]`).
- **Fix:** SurrealDB v4.0.2 natively supports `REFERENCE ON DELETE CASCADE | UNSET | REJECT` (verified live: deleting `parent:p1` auto-deleted `child:c1`). Add explicit `REFERENCE ON DELETE` rules to all child FKs (`forum_reply.thread`, `forum_poll.thread`, `chat_message.channel`, `blog_comment.post`, `social_reply.post`, `hangout_message.room`, `hangout_poll.room`, `wiki_revision.page`, `marketplace_bag_item.listing`, etc.) and decide `REJECT` vs `UNSET` (anonymize to tombstone) for `user` refs.

### P0.10 Non-owner features silently fail due to `FLEXIBLE` embedded arrays + owner-only `UPDATE`
- **Where:**
  - `Marketplace/Detail/api.ts:315–344` (`askListingQuestion`) → updates `marketplace_listing.qa`
  - `Events/Detail/api.ts:280–330` (`submitEventQuestion`, `upvoteEventQuestion`) → updates `event.qa`
  - `Hangouts/Details/api.ts:70–258` (`addHangoutQueueItem`, `voteHangoutQueue`, `playHangoutQueueItem`, `addHangoutMoment`, `deleteHangoutMoment`) → updates `hangout_room.queue` / `moments`
- **Live proof:** Alice's `UPDATE` on Bob's `marketplace_listing:l1`, `event:e1`, and `hangout_room:r1` all returned `[]` (permission silently blocked). Even for owners, reading the array in JS and writing it back is a lost-update race condition.
- **Fix:** Normalize `listing_question`, `event_question`, `hangout_queue_item`, and `hangout_moment` into real `SCHEMAFULL` tables (with `PERMISSIONS FOR create WHERE $auth.status = 'active' AND author = $auth.id`, `FOR update, delete WHERE author = $auth.id OR <parent>.host/seller = $auth.id OR $auth.is_admin = true`) and use `voted` relations for upvotes.

---

## P1 — Connection, Session Lifecycle, Error Handling & Script Bugs

1. **No reconnect / dead client forever (`src/framework/database.ts:126,147–171`):**
   - `client.connect(..., { reconnect: false })` and `getGuestSession()` never invalidate `cachedClient`/`cachedGuest` on socket close or error. If SurrealDB restarts or drops once, the Bun server stays broken until manually restarted.
   - **Fix:** Enable SDK reconnect (or attach close/error invalidation clearing `cachedClient` and `cachedGuest` and deduplicating retries).
2. **Transient DB errors log out every active user (`src/framework/database.ts:191–203`):**
   - `getSession()` catches *every* error from `newSession()`/`use()`/`authenticate()` and appends `Set-Cookie: _dforum_token=; Max-Age=0`.
   - **Fix:** Only clear the cookie on typed auth errors (`AuthenticationError`, `InvalidSessionError`, or invalid-token `NotAllowedError`), never on `ConnectionUnavailableError` or transient transport errors.
3. **String-based HTTP error mapping (`src/framework/http.ts:63–83`, `src/app/lib/auth.ts:243–258`):**
   - `surrealdb` exports typed classes (`AuthenticationError`, `AlreadyExistsError`, `NotAllowedError`, `NotFoundError`, `ThrownError`, `ValidationError`, `SchemaValidationError`, `InvalidSessionError`, `ConnectionUnavailableError`).
   - **Fix:** Match `instanceof` instead of `.message.toLowerCase().includes(...)`.
4. **Double-session churn on login and signup (`src/app/lib/auth.ts:173–271`, `src/framework/database.ts:216–282`):**
   - `surrealSignIn` opens session #1, closes it, then `authenticateUser` opens session #2 just to run `UPDATE $auth.id SET last_seen_at = time::now(), online = true`.
   - `surrealSignUp` opens session #1, closes it, then `registerUser` opens session #2 just to call `getCurrentUser()`.
   - **Fix:** Keep the authenticated session on `ctx.dbSession` and perform the post-auth update/read on that same session.
5. **Cookie & `isHttpsRequest()` duplication:** Duplicated between `src/framework/database.ts:195–201` and `src/app/lib/auth.ts:104–134`. Also rename legacy cookie `_dforum_token` (`database.ts:27`) to a neutral app cookie name (e.g. `session_token`) during the DB reset.
6. **`scripts/reset-db.ts:9` unvalidated identifier interpolation:**
   - Interpolates `${dbName}` directly into ``REMOVE DATABASE IF EXISTS `${dbName}`; DEFINE DATABASE `${dbName}`;``. Validate `/^[a-zA-Z0-9_-]+$/` before interpolating.
7. **Broken login hint & hardcoded `'nina'` demo IDs:**
   - `Auth/Login/index.tsx:127` tells users to sign in as `nina@example.com`, **which does not exist** in `Auth/seed.ts` (seeded users are `elena`, `marcus`, `sara`, `devon` `@community.local`).
   - `CURRENT_USER_ID = 'nina'` / `CHAT_CURRENT_USER_ID = 'nina'` remain hardcoded in:
     - `src/app/views/Hangouts/layout.tsx:20,116`
     - `src/app/views/Hangouts/LoungePane/index.tsx:9,131,310`
     - `src/app/views/Hangouts/Details/index.tsx:6,405`
     - `src/app/views/Chat/Message/index.tsx:9,150`
     - `src/app/views/Chat/ContextPane/index.tsx:13,476`
     - `src/app/views/Wiki/meta.ts:3,51,52`
     - `src/app/views/Wiki/data.test.ts:30,40,90,100`
   - **Fix:** Drive all of these from `getCurrentUser()` and update the login hint to match seeded accounts.

---

## P2 — Schema, Graph Model & Duplication Issues (`src/app/tables/`)

| Issue | Files | Fix |
|---|---|---|
| **Duplicate poll modeling** | `social_post.poll` (`option<object> FLEXIBLE`) **and** separate `social_poll` table | Keep one canonical model (`social_poll` + `voted` edges with option vote events) |
| **Duplicate viewer modeling** | `hangout_room.viewers` (`array<string>`) **and** `joined_room` relation | Remove `viewers` array; query `<-joined_room<-user` |
| **Duplicate read-state modeling** | `member_of.last_read_at` **and** `read_state` relation (`OUT chat_channel`) | Keep `read_state` as the single source of truth |
| **Duplicate parent links** | `forum_reply.{thread,parent}`, `social_reply.post`, `blog_comment.post` **and** `replied_to` relation | Pick one (typed FKs with `REFERENCE ON DELETE CASCADE` are simpler & faster for tree/thread reads; drop redundant dual-writes to `replied_to` or make it graph-only) |
| **Duplicate text storage** | `forum_thread`/`forum_reply` store both `body` and `paragraphs` | Store `body` once; split in view/helper (or compute in query) |
| **Duplicate location fields** | `user.location` and `user.city` (written to same value in `Auth/Account/api.ts:140–141`) | Keep one field |
| **String FK instead of record link** | `hangout_message.reply_to: option<string>` | Change to `option<record<hangout_message>>` |
| **Unlocked thread replies** | `forum_reply.surql` & `Forum/Composer/api.ts` never check `thread.locked = false` | Enforce `thread.locked = false` in `forum_reply` `FOR create` permission |
| **Poll vote integrity** | `Hangouts/Details/api.ts:173–199` increments `options[i].votes` directly (allows infinite voting + race condition) | Use `voted` relation (`UNIQUE(in, out)`) + `DEFINE EVENT` updating option tallies |
| **Missing `voted` event coverage** | `relations/voted.surql` only syncs `forum_thread` and `forum_reply` (ignores `blog_post`, `blog_comment`, all 4 `*_poll` tables) | Handle all target tables or compute poll tallies from `voted` |
| **22 `FLEXIBLE` object fields** | `qa`, `queue`, `moments`, `options`, `blocks`, `media`, `quote`, `link`, `thread_notes`, `run_of_show`, `file`, `code`, `photos`, `swatches`, `metadata` | Extract collaborative items (`qa`, `queue`, `moments`) to tables; type fixed sub-objects with `DEFINE FIELD foo.* ON ...` |
| **Unused/barely-used relations** | `links_to` (1 file), `member_of` (1 file), `joined_room` (2 files), `offered` (3 files), `follows` (4 files), `read_state` (5 files) | Wire cleanly into queries or remove dead edges |
| **Missing indexes / `UNIQUE` traps** | No `FULLTEXT` indexes anywhere (**0**); `reacted` queries filter `record::tb(out) = 'hangout_message'` causing full scans; `chat_channel.slug` & `forum_board.slug` exist alongside record IDs assumed equal to slug | Add `FULLTEXT ANALYZER ... BM25` indexes; add `out_tb` or query by specific record IDs (`out IN $msgIds`); resolve boards by `slug` rather than assuming `id == slug` |
| **Unused `admin_setting` exposure** | `admin_setting.surql:3` is `FOR select FULL` | Split public config (site name, tagline, theme defaults) from internal admin/security policy if sensitive keys are added |
| **Missing `DEFINE EVENT` opportunities** | Only **9** events exist (counters only) | Move mention notifications, poll tallies, wiki backlinks (`links_to`), and admin audit logs into SurrealDB events where appropriate |

---

## P3 — App-Side Cruft, Duplicate Queries & Performance Opportunities

1. **148 uncached `getCurrentUser()` calls across `src/app/`:**
   - Every component/loader inside a single render (`Rail`, layout, list, OP, reply list, reading bar, composer, sidebar) calls `getCurrentUser()`, firing redundant `SELECT ... FROM $auth` round trips on the same request.
   - **Fix:** Memoize the resolved `Promise<AuthUser | null>` on `RequestContext` (invalidating it only on login/signup/logout/profile update). Same for `getWorkspaceConfig()` in `src/app/lib/workspace.ts` (currently called alongside `getSettingOptionsFromDb('default_role')`, reading `admin_setting` twice per action in `Admin/Users/api.ts:49` and `Admin/Invites/api.ts:44`!).
2. **Pulling entire tables into JS instead of querying SurrealDB:**
   - `Forum/ThreadList/api.ts:91–203`: Fetches **all** `forum_thread` rows (including full `body`!), runs correlated `SELECT VALUE author.{...} FROM forum_reply WHERE thread = $parent.id` per thread (N+1 inside SurrealQL), then filters (`board`, `status`, `author`, `tag`, `q`) and sorts (`top`, `new`, `active`) in JS. Also bug: `'new'` sort says `// already ordered by updated_at DESC` instead of `created_at DESC`, and line 153 assumes `board` record ID equals `slug`.
   - `Social/api.ts:142–211`: Runs 2 separate `db.query()` round trips, **4 `SELECT *` queries**, loads **every `social_reply` in the DB** even when fetching 1 post, runs 2 correlated `SELECT count()` subqueries per user across all users, and hardcodes `defaultReposted: false`.
   - `Hangouts/api.ts:262–280,318–338`: Duplicated query that loads **all** rooms, polls, messages, reactions (`record::tb(out)` scan), and all users on every page load with `SELECT *` and zero room filtering/pagination.
   - `Admin/Users/api.ts:654–707` & `Admin/Invites/api.ts:226–264`: Fetch all users/invites, then filter, sort, and count in JS.
   - `workspace.ts:94–142`: Loads all `admin_setting` rows and filters `section`/`q` in JS.
   - `Hangouts/Details/api.ts:118–135,243–257`: Full scan of `hangout_room` just to find which room owns a `queueId` or `momentId`.
   - **Fix:** Push `WHERE`, `ORDER BY`, `LIMIT`, `FULLTEXT @1@` search, and `GROUP BY` counts into SurrealQL; pass `roomId` explicitly to mutations; never `SELECT *` in view loaders.
3. **19 `__guest__` / `__none__` sentinel RecordId hacks:**
   - Found in `Social`, `Forum/{OP,Reply,ReadingBar,ThreadList,ContextPane}`, `Hangouts`, `Homepage`, `Chat/{Message,NavPane}`, `Marketplace`, `Blog`.
   - **Fix:** Verified live that `WHERE in = $auth.id` returns `[]` cleanly for guests — wrap optional user-scoped statements in `IF $auth != NONE { ... }` or omit them when `!user`.
4. **27 `Date.now()` ID generators + racy manual sequences:**
   - `Forum/NewThreadDialog/api.ts:71–78` counts all threads to invent `num = '#1497+count'` (race condition + duplicates after deletes) and slices `Date.now().toString(36).slice(-3)`.
   - `Forum/Composer/api.ts:44` (`r_${Date.now().toString(36)}`) collides under concurrent replies.
   - `Chat/Composer/api.ts:75–84` computes `sort_order = max + 1` in a separate query (race condition) and uses `m-${Date.now().toString(36)}`.
   - **Fix:** Let SurrealDB generate IDs natively (`CREATE forum_thread CONTENT { ... }` or `rand::ulid()` for sortable IDs), and use `created_at` instead of manual `sort_order` for append-only streams.
5. **Duplicate actions & multi-round-trip toggles:**
   - `toggleBagListing` is duplicated verbatim in `Marketplace/Detail/api.ts:274–313` and `Marketplace/BagDrawer/api.ts:53–101`.
   - Toggle actions (`toggleSavedListing`, `toggleBagListing`) do `SELECT` then `DELETE`/`CREATE` in 2–3 round trips instead of one atomic SurrealQL query.
   - `toMs()` unix-timestamp shim is duplicated in `Admin/Users/api.ts:20–26` and `Admin/Invites/api.ts:26–32`.
   - `toIso()` in `src/app/lib/auth.ts:47–61` still carries legacy unix-number conversion (`value > 1e12 ? value : value * 1000`).
6. **Over-engineered / unused exports:**
   - `jsonify` exported from `src/framework/database.ts:10,22` with **0 callers**.
   - `idStr` (**438** occurrences) and `RecordId` (**623** occurrences) leak DB record plumbing across nearly every view; centralize record-to-DTO projection in the query (`record::id(id) AS id`) where clean.
   - `normalizeUser` (`auth.ts:63–93`) manually coerces 27 fields despite `SCHEMAFULL`.
   - `getUserActivity` (`auth.ts:284–321`) runs 7 separate `count()` queries (fine in 1 batch, just check whether it's only called on `/account?section=data`).
   - `AccountMock/` still contains **48 files** of pre-SurrealDB mock/dev examples at the repo root — confirm whether still needed or safe to archive/remove.
   - `Promise.all` across **19 view files** firing parallel independent `db.query()` calls that can often be collapsed into a single multi-statement SurrealQL batch.

---

## Performance Findings

- **Current live status:** Cannot run a meaningful `/forum` RPS benchmark until the stale `surreal` PID `767` (missing `--allow-guests`) is replaced — `/forum` currently short-circuits to `403 Forbidden` in `14.7ms`.
- **Static baseline:** `/themes` (no DB queries) responds in **`27.5ms`**, which indicates significant SSR/framework overhead per request even before SurrealDB runs — once PID `767` is fixed, benchmark both `/themes` (framework floor) and `/forum` (DB + SSR) plus an isolated raw query benchmark so DB time vs Bun/SSR time are separated clearly.
- **Biggest expected DB wins after cleanup:**
  1. Per-request `getCurrentUser()` + `getWorkspaceConfig()` memoization (eliminates redundant DB round trips on every single page load).
  2. Replacing `SELECT *` + full-table JS filtering (`Forum/ThreadList`, `Social`, `Hangouts`, `Admin/Users`) with indexed `WHERE`/`ORDER BY`/`LIMIT` + `FULLTEXT BM25`.
  3. Removing correlated N+1 subqueries (`reply_authors` in `Forum/ThreadList`, `followers_count`/`following_count` in `Social/api.ts:147–148`).
  4. Collapsing sequential `db.query()` calls (`Social/api.ts`, toggle actions, `Admin/*`) into single batched SurrealQL statements.

---

## Clean DB-Drop-and-Rebuild Execution Checklist

Because you are open to dropping the DB again instead of patching schema hacks, do this in order:

1. **Fix the running environment first:**
   - Kill stale orphaned `surreal`, `caddy`, `bun`, and `bootstrap` processes; start cleanly via `scripts/start.sh` so PID on `8004` actually runs with `--allow-guests`.
   - Validate identifier regex in `scripts/reset-db.ts`.
   - Re-verify all routes return `200` and record baseline RPS for `/themes` and `/forum`.

2. **Rebuild auth & session revocation properly (SurrealDB v4 native):**
   - Move/lock `password_hash` (`PERMISSIONS FOR select, create, update NONE` or dedicated `user_credential` table with `PERMISSIONS NONE`).
   - Lock `email`, `token_version`, `completed`, `response_time`, `joined`, `created_at`, `last_seen_at` with field-level `PERMISSIONS`.
   - Add `auth_session` table + `DEFINE ACCESS ... WITH REFRESH` + `AUTHENTICATE { ... }` checking `status = 'active'` and non-revoked session / matching `token_version`.
   - Validate `$id` and `$avatar` URLs inside `00_access.surql` `SIGNUP`.
   - Replace `fn::change_password` with `surrealSignIn` re-verification + locked server-side hash update (and revoke other `auth_session` rows).
   - Wire `Admin/Sessions`, `Admin/Users` suspend/sign-out/revoke-single-session, and `Auth/Account` active session count to real `auth_session` rows; honor `session_ttl_days` and `max_sessions_per_user`.

3. **Harden all table & relation permissions + referential integrity:**
   - Add `$auth.status = 'active'` and `author`/`host`/`seller`/`owner = $auth.id` checks to every `FOR create` rule.
   - Lock counters (`votes`, `likes`, `reply_count`, `comment_count`, `going_count`, `views`), moderation flags (`pinned`, `locked`, `solved`), and `author` against user `UPDATE`.
   - Check `thread.locked = false` on `forum_reply` `FOR create`.
   - Lock `chat_channel` / `chat_message` / `member_of` for private channels & DMs.
   - Fix `notification`, `tag`, `upload`, `*_poll`, `tagged`, `replied_to`, `mentions`, `links_to`, and `offered` permissions.
   - Add `REFERENCE ON DELETE CASCADE | UNSET | REJECT` to all child/user record links.

4. **Clean up schema duplication & normalize collaborative arrays:**
   - Drop duplicate `social_post.poll`, `hangout_room.viewers`, `member_of.last_read_at`, `user.city`, and redundant `body`/`paragraphs` & FK/`replied_to` double-writes.
   - Extract `marketplace_question`, `event_question`, `hangout_queue_item`, and `hangout_moment` into `SCHEMAFULL` tables.
   - Change `hangout_message.reply_to` to `option<record<hangout_message>>`.
   - Add `DEFINE ANALYZER` + `FULLTEXT ... BM25` indexes for forum, social, blog, wiki, events, marketplace, and admin search.
   - Expand `voted` events to cover polls & blog items (or compute poll tallies from `voted`).

5. **Simplify `src/framework/` and `src/app/lib/`:**
   - Add reconnect / stale-session reset to `src/framework/database.ts`.
   - Restrict cookie clearing in `getSession()` to typed auth errors (`AuthenticationError`, `InvalidSessionError`).
   - Switch `http.ts` and `auth.ts` to `instanceof` checks on `surrealdb` error classes.
   - Reuse the session across login/signup instead of opening 2 sessions; remove unused `jsonify` export; unify cookie helpers and rename `_dforum_token`.
   - Memoize `getCurrentUser()` and `getWorkspaceConfig()` per request on `RequestContext`.

6. **Clean up view queries & remaining demo cruft:**
   - Move filtering/sorting/search/counts into SurrealQL across `Forum/ThreadList`, `Social`, `Hangouts`, `Admin/Users`, `Admin/Invites`, and `workspace.ts`; eliminate all `SELECT *`.
   - Delete all 19 `__guest__` / `__none__` sentinel hacks.
   - Replace `Date.now()` IDs and `count()`-based sequence numbers with native SurrealDB IDs / `rand::ulid()`.
   - Deduplicate `toggleBagListing` and `toMs()`; collapse toggle actions into single atomic queries.
   - Fix `Auth/Login/index.tsx:127` (`nina@example.com` → real seeded account) and remove all remaining `CURRENT_USER_ID = 'nina'` constants in `Hangouts/`, `Chat/`, and `Wiki/`.
   - Audit `AccountMock/` (48 files) and remove or move to dev-only if unused.

7. **Drop DB, re-bootstrap, and run verification suite:**
   - Run `scripts/reset-db.ts` against the fresh SurrealDB v4.0.2 instance.
   - Re-run all auth/permission/event probes from this audit (every P0 exploit must fail; `change_password`, non-owner Q&A/queue/moments, and event counters must all pass).
   - Re-benchmark `/themes`, `/forum`, `/`, `/chat`, `/social`.
