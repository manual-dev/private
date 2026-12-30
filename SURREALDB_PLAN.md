# SurrealDB Clean Architecture & Migration Plan

This document is the execution plan for replacing the leftover SQLite/rqlite glue in this repository with a clean, idiomatic **SurrealDB v4.0.2 + `surrealdb@^2.2.2`** implementation. It is based on a full audit of the current codebase and live benchmarks run against Bun 1.5.0 and SurrealDB v4.0.2.

> **Do not** work around older Bun versions (`AGENTS.md` targets **Bun 1.5 only**).
> **Do not** expose SurrealDB to the browser — Bun is the sole database client. Centrifugo continues to handle browser WebSocket pub/sub.
> **Start fresh** — drop `data/surreal/db` once the new schema, tables, and seeds are ready.

---

## 1. Current Audit Summary (Concrete Findings)

### 1.1 Architecture & Performance Reality
Live benchmarks (Bun 1.5.0, SurrealDB v4.0.2 on port `8004`, concurrency 10):

| Measurement | Throughput | Latency |
| --- | ---: | ---: |
| Raw `db.query('SELECT id, title FROM forum_thread')` | **1,259.7 rps** | 0.79 ms/req |
| `Forum/NewThreadDialog/api.ts` (`listWritableForumChannels`) | 910.3 rps | 1.10 ms/req |
| `Forum/ThreadList/api.ts` (`getForumTopicListData`) | 581.3 rps | 1.72 ms/req |
| Full SSR `http://127.0.0.1:3001/forum` (Bun direct) | 282.0 rps | 3.55 ms/req |
| Full SSR `http://127.0.0.1:3000/forum` (through Caddy) | 306.2 rps | 3.27 ms/req |
| Full SSR `http://127.0.0.1:3001/themes` (zero DB queries) | 137.7 rps | 7.26 ms/req |

Key takeaways:
1. **SurrealDB itself is already > 1,200 rps** for simple reads over the single persistent WebSocket.
2. **Remaining `/forum` overhead (~2.5 ms DB + ~1–2 ms SSR/framework)** comes from:
   - Running **separate queries per widget** on the same page (`ThreadList` + `NewThreadDialog`, plus `Rail` calling `getCurrentUser()` on every route).
   - **Correlated subqueries per thread** in `Forum/ThreadList/api.ts` (`reply_count` and `reply_authors`) with **zero non-unique indexes** in `schema.surql`.
   - **Per-query `newSession` + `use` + `authenticate` + `closeSession` round-trips** in `src/framework/database.ts` (measured `newSession + use` alone is **4.89 ms**; `forkSession` is **45.63 ms**).
   - **Running dev server with `--watch --check`** and framework SSR overhead (even DB-less `/themes` is 137 rps in dev).
   - **`jsonify(...)` + wrapper overhead** on every query result in `src/framework/database.ts`.

### 1.2 Connection, Auth & Security Bugs
1. **Session churn per query (`src/framework/database.ts` lines 161–171):** Every authenticated query calls `db.newSession()`, `session.use()`, `session.authenticate(token)`, runs **one** query, and calls `session.closeSession()`. That adds 4 extra RPC round-trips on every single query.
2. **Request context never binds auth (`src/framework/http.ts`):** `runRequest` never attaches the request's auth cookie to `AsyncLocalStorage`, so by default **every SSR view and action runs as `root`** — bypassing all SurrealDB `PERMISSIONS`.
3. **169 `asRoot` / `runAsCurrentUser` / `withSurrealAuth` occurrences** across `src/`, with `asRoot` used as the default escape hatch for normal user actions (top offenders: `src/app/lib/auth.ts` (15), `Hangouts/Theater/api.ts` (8), `Events/Detail/api.ts` (8), `Wiki/Aside/api.ts` (7), `Homepage/api.ts` (7), `Hangouts/LoungePane/api.ts` (7), `Hangouts/Details/api.ts` (7), `Homepage/Aside/api.ts` (6), `Events/Agenda/api.ts` (6), `Chat/Message/api.ts` (6)).
4. **Hardcoded fake current user IDs (`'nina'` / `'devon'`)** across **40+ view files**, while `Auth/seed.ts` only creates `elena`, `marcus`, `sara`, and `devon` (no `user:nina` exists in a fresh database!).
5. **Direct DB exposure in `Caddyfile` (lines 155–168):** `/_db/*` reverse-proxies straight to SurrealDB (`reverse_proxy {$SURREAL_UPSTREAM}`), violating the requirement that Bun is the only client talking to SurrealDB.
6. **Privilege escalation & secret leakage holes in `src/framework/schema.surql`:**
   - `user` table has **no field-level permissions**:
     - `FOR select WHERE status = 'active' ...` exposes `password_hash` to any query that omits `OMIT password_hash`.
     - `FOR update WHERE id = $auth.id` allows a signed-in user to set `is_admin = true`, `role = 'Admin'`, or `status = 'active'`.
   - `DEFINE ACCESS user ... SIGNUP` accepts `$role` directly from signup variables instead of assigning a safe default or validating an invite inside SurrealDB.
   - `blog_post` `FOR select` checks `status = 'published'`, while `Blog/layout.tsx` / `Blog/seed.ts` mix `status` and draft assumptions inconsistently.
   - `src/app/lib/auth.ts` calls `UPDATE type::record(${rid})` (double-wrapping a `RecordId`), keeps SQLite `0 | 1` booleans (`online`, `is_admin`, `illustrated`, etc.), has a no-op `revokeOtherSessions()`, and hardcodes `activeSessions: 1`.

### 1.3 Monolithic Schema, Broken Seeds & Weak Graph Model
- **One monolithic 340-line `src/framework/schema.surql`**:
  - All 34 node tables are `SCHEMALESS` with **zero `DEFINE FIELD` types/defaults/assertions** and **only 2 indexes total** (`user_email_idx`, `user_handle_idx`).
  - All 16 `TYPE RELATION` tables lack `IN <table1> OUT <table2>` constraints and lack uniqueness indexes (re-running `seed.ts` duplicates edges on every `RELATE`).
  - Per-user state (`unread`, `saved`, `watching`, `upvoted`) is stored directly on shared records (e.g. `forum_thread` in `Forum/NewThreadDialog/api.ts`) instead of user-scoped graph edges.
- **10 `seed.ts` files (491 lines total)** drift wildly from the queries:
  - `Hangouts/seed.ts` writes `live: true, topic: '...'`; `Hangouts/api.ts` reads `status`, `desc`, `viewers`, `queue`, `moments`, `yt_id`.
  - `Events/seed.ts` writes `starts_at` / `ends_at` (unix ints), `description`, `kind`; `Events` / `Homepage` read `start_iso`, `desc`, `format`, `image`, `going_count`, `capacity`.
  - `Marketplace/seed.ts` writes `price`, `status`, `description`; `Marketplace` / `Homepage` read `price_usd`, `mode`, `flaws`, `images`/`images_json`, `posted_at`.
  - `Blog/seed.ts` writes `read_time`, `created_at`, `body`; `Blog` reads `read_min`, `published_at`, `date_label`, `blocks`/`blocks_json`, `tags`/`tags_json`, `saved`, `series_id`, `author_id`.
  - `Wiki/seed.ts` writes `updated_at` as a unix integer; `Wiki/History/api.ts` writes `updated_at` as an ISO date string `'YYYY-MM-DD'`.
  - Duplicate ownership links: seeds write both `author: user:elena` fields **and** `RELATE user:elena->authored->...` edges.
  - Timestamps use unix ints (`time::unix(time::now())`) instead of native SurrealDB `datetime` (`time::now()`).

### 1.4 Leftover SQL/rqlite Cruft & Over-Wrapped `#database`
- **`src/framework/database.ts` (429 lines)** invents a custom wrapper API (`DbTuple`, `SurrealResponseEntry`, `surql`, `surqlOne`, `surqlBatch`, `surqlBatchParams`, `executeSurql`, `rawId`, `recordId`, `asRoot`, `withSurrealAuth`, `validateParam`, `jsonify`) instead of exposing the native `surrealdb` SDK surface directly.
  - Current `#database` import counts across `src/`: `surql` (77), `rawId` (54), `surqlOne` (38), `asRoot` (37), `recordId` (33), `surqlBatch` (18), `executeSurql` (10), `surqlBatchParams` (1).
- **`*_json` / `JSON.parse()` SQLite leftovers** (100+ occurrences):
  - Worst files: `Social/api.ts` (15), `Events/Detail/api.ts` (14), `Marketplace/Detail/api.ts` (9), `Chat/ContextPane/api.ts` (7), `Blog/Aside/api.ts` (6), `Social/Post/PollCard/api.ts` (5), `Homepage/api.ts` (5), `Blog/layout.tsx` (5), `Marketplace/SellListingDialog/api.ts` (4), `Marketplace/layout.tsx` (4), `Chat/NavPane/api.ts` (4), `Chat/Message/api.ts` (4).
  - Dual columns like `tags`/`tags_json`, `blocks`/`blocks_json`, `images`/`images_json`, `viewers`/`viewers_json`, `desc`/`description`, `text`/`body`, `price`/`price_usd`, `read_min`/`read_time`, `author`/`author_id`.
- **`type::record(...)` string-parsing calls** (170+ occurrences across 40+ files) instead of native `RecordId` values.
- **Legacy `AccountMock/` folder** at repo root still contains rqlite/SQL demo files (`AccountMock/_dev_examples/`).

---

## 2. Target Architecture

### 2.1 Single Process-Owned WebSocket + Per-Request Multiplexed `SurrealSession`
Bun owns **one** persistent WebSocket connection to SurrealDB (`ws://127.0.0.1:8004/rpc`). **Never** open a WebSocket per HTTP request, and **never** expose `/_db/*` in `Caddyfile`.

`surrealdb@2.2.2` natively supports multiplexed logical sessions over a single WebSocket via `Surreal.newSession()` and `SurrealSession`:
- `session.use({ namespace, database })`
- `session.authenticate(token)`
- `session.signin(...)` / `session.signup(...)`
- `session.transaction(fn)` / `session.beginTransaction()`
- `session.invalidate()` / `session.reset()`
- `session.closeSession()`

How request scoping should work (zero hacks, 100% stateless Bun):
1. **Base process connection (`getDb()`):** Single `Surreal` WebSocket connected to `SURREAL_URL` with **no root auth on the request path** (only namespace/database selected — or root kept on a completely separate `getAdminDb()` used solely by bootstrap/CLI scripts and rare internal system tasks like reading `admin_invite` during registration if not moved into SurrealDB `DEFINE ACCESS`).
2. **Anonymous/public guest session (shared, read-only):** Maintain **one** pre-bound unauthenticated `SurrealSession` (`{ namespace, database }`, `$auth = NONE`). Unauthenticated GET requests reuse this session with **0 extra RPCs** and SurrealDB enforces `FOR select` public permissions natively.
3. **Authenticated request session (lazy, per-request in `AsyncLocalStorage`):**
   - In `src/framework/http.ts` (`runRequest`), store the request's `_dforum_token` cookie (if present) on `RequestContext` — do **not** hit SurrealDB eagerly for routes/requests that never query the DB.
   - On the first DB call during that HTTP request, call `db.newSession()` → `session.use({ ns, db })` → `session.authenticate(token)` **once**, and store the session on `RequestContext`.
   - Every subsequent query/action/mutation in that same request reuses that single `SurrealSession` (0 extra session RPCs).
   - In `runRequest`'s `finally` block, call `session.closeSession()` (closes only the logical session, never the WebSocket).
   - If `authenticate(token)` fails (expired/invalid JWT), clear the cookie and fall back to the guest session (or return 401 for protected routes/actions) rather than elevating to root.
4. **Optional later optimization (benchmark first):** If authenticated SSR throughput needs a boost after request-scoped sessions are in place, benchmark a small bounded LRU session cache keyed by token hash (with explicit eviction on logout/password change and short idle TTL) against per-request `newSession()`. Do **not** use `forkSession()` unless re-benchmarked (it measured 45.6 ms vs 4.9 ms for `newSession + use` on v4.0.2).
5. **Remove `/_db/*` from `Caddyfile`** so no browser request can ever reach SurrealDB directly.

### 2.2 Thin `#database` Module (No Wrapper Abstraction)
Replace the 429-line wrapper in `src/framework/database.ts` with a thin (~80–120 line) entry point that **re-exports native `surrealdb` primitives** and adds only connection/session lifecycle:

**Re-export directly from `surrealdb`:**
- `RecordId`, `StringRecordId`, `Table`, `surql`, `raw`, `Surreal`, `SurrealSession`, `SurrealError`, `jsonify` (only if a caller explicitly needs plain JSON; prefer typed `RecordId` directly in server code and serialize only at HTML/JSON boundaries).

**Keep only minimal process/request helpers:**
- `getDb(): Promise<Surreal>` — returns the single process-owned WebSocket client (with `reconnect: false` on unreachable hosts or proper health reset on socket drop).
- `getSession(): Promise<SurrealSession>` — returns the current request's `SurrealSession` from `AsyncLocalStorage` (lazily authenticating from `_dforum_token`), or the shared guest session for anonymous requests.
- `closeDb(): Promise<void>` — clean shutdown hook for `src/framework/start.ts` and `scripts/bootstrap.sh`.
- `getSystemDb(): Promise<Surreal>` (or isolated `src/framework/system-db.ts`) — separate root-authenticated client imported **only** by `scripts/bootstrap.sh`, table setup, and seed runners (never imported from `src/app/views/`).
- **Delete** `DbTuple`, `SurrealResponseEntry`, `surqlOne`, `surqlBatch`, `surqlBatchParams`, `executeSurql`, `asRoot`, `withSurrealAuth`, `validateParam` gymnastics, and `rawId` wrappers. Let callers write native:
  ```ts
  import { RecordId, getSession, surql } from '#database'

  const db = await getSession()
  const [boards, threads] = await db.query(surql`
    SELECT id, slug, name FROM forum_board ORDER BY sort_order ASC;
    SELECT id, title, author.{id, name, avatar} AS author
    FROM forum_thread
    WHERE board = ${new RecordId('forum_board', boardId)}
    ORDER BY pinned DESC, created_at DESC;
  `).collect()
  ```
- Let SurrealDB's real `SurrealError` subclasses (`NotFoundError`, `QueryError`, `ServerError`, `NotAllowedError`, etc.) propagate directly to the boundary handler instead of flattening everything into `[null, Error]` tuples. Map permission/auth errors cleanly to HTTP `401`/`403` in `http.ts` / `action.ts`.

### 2.3 SurrealDB-Owned Authentication & Authorization
Move **all** identity, access control, field hiding, and ownership rules into SurrealDB:

1. **Native `DEFINE ACCESS user ON DATABASE TYPE RECORD`** (`src/app/tables/user.surql`):
   - `SIGNIN`: verify `email` + `status = 'active'` + `crypto::argon2::compare(password_hash, $pass)`.
   - `SIGNUP`:
     - Validate `allow_registration`, `maintenance_mode`, `min_password_length`, and optional/required `admin_invite` **inside** the `SIGNUP` clause (eliminates `asRoot` reads of `admin_invite` and `admin_setting` in `registerUser()`!).
     - Hardcode `is_admin = false`, `status = 'active'`, and derive `role` from `admin_invite.role` or `admin_setting:default_role` — **never** accept `$role` or `$is_admin` from signup variables.
     - Reject duplicate email/handle via `UNIQUE` indexes (`user_email_idx`, `user_handle_idx`).
     - Increment `admin_invite.uses` atomically when an invite is consumed (or inside a `DEFINE EVENT` / `SIGNUP` transaction).
   - `DURATION FOR TOKEN 30d, FOR SESSION 30d` (or switch to short-lived access token + refresh/revocation via `DEFINE ACCESS` / `token_version` field checked in `SIGNIN` + `PERMISSIONS` so `revokeOtherSessions` actually works!).
2. **Field-level permissions on `user`:**
   - `DEFINE FIELD password_hash ON user TYPE string PERMISSIONS FOR select NONE;` — impossible to leak even via `SELECT * FROM user`.
   - `DEFINE FIELD is_admin ON user TYPE bool DEFAULT false PERMISSIONS FOR create, update WHERE $auth.is_admin = true;` — blocks privilege escalation.
   - `DEFINE FIELD role ON user TYPE string DEFAULT 'Member' PERMISSIONS FOR create, update WHERE $auth.is_admin = true;`
   - `DEFINE FIELD status ON user TYPE string DEFAULT 'active' ASSERT $value IN ['active', 'suspended', 'deleted'] PERMISSIONS FOR create, update WHERE $auth.is_admin = true;`
   - `DEFINE FIELD email ON user TYPE string PERMISSIONS FOR select WHERE id = $auth.id OR $auth.is_admin = true;` — keep member emails private from public directory reads.
   - Use native `bool` (`true`/`false`), **not** `0`/`1`.
3. **Table & Edge permissions:**
   - Enforce ownership directly on `forum_thread`, `forum_reply`, `chat_message`, `blog_post`, `social_post`, `social_reply`, `event`, `hangout_room`, `hangout_message`, `marketplace_listing`, `marketplace_wanted`, `marketplace_bag_item`, `notification`, and every relation table (`follows`, `subscribes`, `bookmarked`, `reacted`, `attends`, `offered`, `voted`, `joined_room`, `member_of`, `edited`).
   - Use `$auth.id` directly in queries (`CREATE forum_thread CONTENT { ..., author: $auth.id }`, `RELATE $auth.id->bookmarked->$thread`, `WHERE in = $auth.id`) — SurrealDB validates identity automatically.
4. **Remove all `asRoot` from `src/app/views/` and `src/app/lib/auth.ts`:**
   - `getCurrentUser()` simply queries `SELECT * FROM $auth` on the request session (since `password_hash` has `FOR select NONE`).
   - `updateUserPassword()` runs as the user's own session after verifying the current password (or via a `DEFINE FUNCTION fn::change_password($current, $next)` inside SurrealDB with `crypto::argon2::compare`!).
   - `last_seen_at` / `online` update runs on the user's own session (`UPDATE $auth.id SET last_seen_at = time::now(), online = true`).
   - **Delete every hardcoded `CURRENT_USER_ID = 'nina' | 'devon'`.** Mutations require an authenticated `$auth` (redirect to `/login` or return `401`). Views render signed-out UI cleanly when `$auth` is absent.

### 2.4 Modular `src/app/tables/` Directory (Replacing Monolithic `schema.surql`)
Split the single 340-line `src/framework/schema.surql` into focused, readable files under `src/app/tables/` (one file per table or cohesive domain group, using `DEFINE TABLE IF NOT EXISTS`, `SCHEMAFULL`, typed `DEFINE FIELD`, `DEFINE INDEX`, and `PERMISSIONS`):

```
src/app/tables/
  00_access.surql              # DEFINE ACCESS user ON DATABASE TYPE RECORD, shared functions
  core/
    user.surql
    tag.surql
    notification.surql
    upload.surql
  admin/
    admin_setting.surql
    admin_setting_section.surql
    admin_invite.surql
    admin_audit_log.surql
  forum/
    forum_board.surql
    forum_thread.surql
    forum_reply.surql
    forum_poll.surql
  chat/
    chat_channel.surql
    chat_message.surql
    chat_poll.surql
  blog/
    blog_series.surql
    blog_post.surql
    blog_comment.surql
  social/
    social_topic.surql
    social_post.surql
    social_reply.surql
    social_poll.surql
  events/
    event.surql
  hangouts/
    hangout_room.surql
    hangout_message.surql
    hangout_poll.surql
  marketplace/
    marketplace_listing.surql
    marketplace_wanted.surql
    marketplace_bag_item.surql
  wiki/
    wiki_page.surql
    wiki_revision.surql
  relations/
    follows.surql
    subscribes.surql
    authored.surql
    replied_to.surql
    reacted.surql
    bookmarked.surql
    mentions.surql
    tagged.surql
    attends.surql
    hosted.surql
    joined_room.surql
    member_of.surql
    offered.surql
    links_to.surql
    edited.surql
    voted.surql
```

Bootstrap (`src/framework/bootstrap.ts`):
- Discover and apply `src/app/tables/**/*.surql` in deterministic sorted order (`00_access.surql`, core, feature tables, `relations/`).
- Every statement must be idempotent (`DEFINE ... IF NOT EXISTS` or `DEFINE ... OVERWRITE` for intentional dev resets).
- Keep a clean `scripts/reset-db.ts` (or `bun scripts/reset-db.ts`) that wipes `data/surreal/db`, applies all `src/app/tables/**/*.surql`, and runs the updated seeds.
- Consolidate/fix every `seed.ts` so it conforms strictly to the `SCHEMAFULL` definitions and uses **idempotent edge IDs** or `UNIQUE` relation indexes (`DEFINE INDEX ... ON reacted FIELDS in, out, emoji UNIQUE`) so re-seeding never duplicates edges.
- **Note on `SCHEMAFULL`:** Because SurrealDB enforces field types, defaults, and constraints on `SCHEMAFULL` tables, schema drift between seeds and views fails loudly immediately at bootstrap time instead of silently returning `undefined`.

### 2.5 Revised Graph Data Model
Make one deliberate rule for every relationship in the app: **pick either a typed record link OR a `TYPE RELATION` edge — never maintain both redundantly.**

| Relationship | Canonical Model | Why |
| --- | --- | --- |
| Primary owner (`author`, `host`, `seller`, `recipient`, `owner`) | Typed `record<user>` field on the node (e.g. `author: record<user>`) | Single-hop `author.{id, name, avatar}` projection, fast `WHERE author = $u`, zero dual-write drift. Drop redundant `authored` / `hosted` edges unless a unified cross-table activity feed genuinely queries them (or maintain them via `DEFINE EVENT` automatically!). |
| Parent container (`board`, `thread`, `channel`, `room`, `post`, `series`, `page`) | Typed `record<...>` field with an index | Fast indexed `WHERE thread = $t`, `WHERE channel = $c`, `WHERE board = $b`. |
| Many-to-many & per-user state | `TYPE RELATION IN ... OUT ...` with `UNIQUE` index on `(in, out)` (or `(in, out, emoji)`) | Clean graph traversals (`->tagged->tag`, `->follows->user`, `<-attends<-user`), zero duplicates. |
| Per-user flags (`saved`, `unread`, `watching`, `upvoted`, `bookmarked`, `rsvp`) | **Never** booleans on shared nodes. Always user-scoped edges (`bookmarked`, `subscribes`, `voted`, `attends`, `read_state`). | Multi-user correctness & native SurrealDB permissions (`WHERE in = $auth.id`). |
| Lists/rich content (`tags`, `blocks`, `images`, `media`, `viewers`, `options`, `paragraphs`, `queue`, `moments`) | Native `array<...>` / `object` fields (or `tagged` edges for cross-app tags) | Delete **all** `*_json` string columns and `JSON.parse()` helpers. |
| Timestamps | Native `datetime` (`DEFAULT time::now()`) | Removes unix-int vs ISO-string mismatch (`Wiki/seed.ts` vs `Wiki/History/api.ts`, `Events`, etc.). |
| Booleans | Native `bool` | Removes `0`/`1` SQLite normalization in `auth.ts` and views. |
| Canonical field names | Pick ONE name per concept: `body` (not `text` + `body`), `description` (not `desc` + `description`), `price_usd` (not `price` + `price_usd`), `read_min` (not `read_min` + `read_time`), `published_at` / `starts_at` / `updated_at` / `created_at` (not `*_label` persisted in DB — format dates in the UI or helper). | Eliminates all `row.foo ?? row.bar` fallback chains. |
| Indexes | Add explicit `DEFINE INDEX` on every hot filter/sort/join field: `forum_thread(board, pinned, created_at)`, `forum_thread(created_at)`, `forum_reply(thread, created_at)`, `chat_message(channel, sort_order, created_at)`, `blog_post(status, published_at)`, `blog_comment(post)`, `social_post(created_at)`, `social_reply(post)`, `event(starts_at)`, `hangout_room(status, sort_order)`, `hangout_message(room, created_at)`, `marketplace_listing(mode, posted_at)`, `wiki_page(slug UNIQUE)`, `wiki_revision(page, rev_order)`, plus `UNIQUE` indexes on relation edge keys. | Turns full-table scans into index lookups. |
| Counters | Consider `DEFINE EVENT` triggers on `forum_reply`, `social_reply`, `blog_comment`, `voted`, `attends` to maintain denormalized `reply_count`, `vote_count`, `going_count` atomically on the parent node. | Turns `Forum/ThreadList` correlated subqueries into O(1) field reads! |

### 2.6 Idiomatic SurrealQL Queries Across Every View
Once tables are `SCHEMAFULL`, typed, and indexed, rewrite every view's colocated `api.ts` to follow modern SurrealQL:
- **Zero `type::record(...)` on bound values** — pass native `new RecordId(table, id)` directly.
- **Zero `SELECT * FROM user`** — field-level `FOR select NONE` protects `password_hash`, and queries still select only needed columns (`author.{id, name, avatar, illustrated}`).
- **Zero `FETCH` + dot-projection combos** (causes errors in SurrealDB v4; use dot-projection `author.{id, name, avatar}` directly).
- **One batched `db.query(surql\`...; ...;\`).collect()` per page render** (or per route loader), not `Promise.all` of 3–7 separate queries.
- **Only emit active `WHERE` predicates** (avoid `WHERE ($x = NONE OR array::any(...))` — SurrealDB v4 still evaluates expensive predicates even when `$x` is `NONE`).
- **Push filtering, sorting, counting, pagination, and graph traversals into SurrealDB** — eliminate JS-side full-table downloads and `Map`-joining.
- **Keep colocated `api.ts` exports** usable both as SSR helpers and server actions.
- **Delete or isolate legacy `AccountMock/`** (or confirm with the user before deleting any files in `AccountMock/_dev_examples/`).

Priority order by query debt found in audit:
1. `src/app/lib/auth.ts` + `src/app/views/Auth/*` + `src/app/views/Admin/*` (auth foundation, remove `asRoot`, fix `type::record` and `0|1` booleans)
2. `src/app/views/Forum/*` (combine `ThreadList` + `NewThreadDialog` boards query, use `reply_count` maintained by `DEFINE EVENT`, user-scoped `bookmarked`/`subscribes`/`voted` edges, drop hardcoded `'nina'`)
3. `src/app/views/Chat/*` (`ContextPane`, `NavPane`, `Message`, `StageBar`, `Composer`, `CreatePollDialog`, `EmojiPopover`, `CreateChannelDialog`)
4. `src/app/views/Social/*` (remove 15 `*_json` / `JSON.parse` calls, unify `social_reply` / `replied_to`)
5. `src/app/views/Hangouts/*` (remove 37 `type::record` calls across `Theater`/`LoungePane`/`Details`, align seed fields)
6. `src/app/views/Events/*` (remove 14 `JSON.parse` calls, replace `start_iso`/`desc` mismatch with `datetime` `starts_at` and `description`)
7. `src/app/views/Blog/*` (remove `*_json` dual columns, align `read_min`/`published_at`/`status`)
8. `src/app/views/Marketplace/*` (fix `BagDrawer/api.ts` `FETCH listing` query, remove `images_json`, align `price_usd`/`mode`)
9. `src/app/views/Wiki/*` (unify `updated_at` to `datetime`, keep `links_to` edges synced on save via `DEFINE EVENT` or transaction)
10. `src/app/views/Homepage/*` (single batched query for hero + tiles + pulse + aside; drop `devon` hardcode)
11. `src/app/views/Rail/index.tsx` (avoid redundant `getCurrentUser()` RPC when already loaded, or rely on the request-scoped `SurrealSession` + lightweight `SELECT id, name, avatar, is_admin FROM $auth`)

---

## 3. Step-by-Step Execution Order

1. **Close browser DB access & prep clean baseline**
   - Remove the `/_db/*` block from `Caddyfile`.
   - Confirm whether `AccountMock/` should be removed or left alone (check in with user before deleting).
2. **Create `src/app/tables/` schema (SCHEMAFULL, typed, indexed, secured)**
   - Create `00_access.surql`, core tables, feature tables, and constrained `relations/*.surql`.
   - Add field-level permissions (`password_hash` `FOR select NONE`; `is_admin`/`role`/`status` admin-only).
   - Add `DEFINE EVENT` triggers where helpful (e.g., `reply_count` on `forum_thread`, `going_count` on `event`, `uses` increment on `admin_invite`).
   - Add indexes on all hot filter/sort/join fields and `UNIQUE` indexes on relation edge keys.
3. **Replace `src/framework/database.ts` with thin native `#database` + request-scoped sessions**
   - Export native `surrealdb` primitives (`RecordId`, `Table`, `surql`, `raw`, `Surreal`, `SurrealSession`, `SurrealError`, etc.).
   - Implement single process-owned WebSocket (`getDb()`), shared guest session, and lazy per-request `SurrealSession` stored on `RequestContext` in `AsyncLocalStorage` and closed in `runRequest`'s `finally`.
   - Put root access in a separate `src/framework/system-db.ts` used only by bootstrap/seed/CLI scripts.
   - Update `src/framework/http.ts`, `src/framework/handlers/action.ts`, and `src/framework/start.ts`.
4. **Update `src/framework/bootstrap.ts` & all 10 `seed.ts` files**
   - Load and apply `src/app/tables/**/*.surql` in deterministic order.
   - Delete `src/framework/schema.surql` once parity is confirmed.
   - Align all 10 `seed.ts` files with the new `SCHEMAFULL` schema (native `datetime`, `bool`, arrays/objects, no dual columns, idempotent `RELATE` / `UNIQUE` indexes).
   - Drop `data/surreal/db`, run bootstrap + seeds from scratch, and verify zero errors.
5. **Refactor `src/app/lib/auth.ts`, `Auth/*`, and `Admin/*`**
   - Remove `asRoot`, `0|1` booleans, `type::record(${rid})`, and client-side invite/role logic.
   - Implement real session revocation (`token_version` checked in `SIGNIN` + table `PERMISSIONS`, or server-managed session table).
   - Ensure every cookie read/write, password change, and logout flows through SurrealDB's native auth.
6. **Refactor views (`Forum` → `Chat` → `Social` → `Hangouts` → `Events` → `Blog` → `Marketplace` → `Wiki` → `Homepage` → `Rail`)**
   - Replace removed wrapper imports with native `surql`, `RecordId`, `getSession`.
   - Eliminate all `asRoot`, `type::record`, `*_json`, `JSON.parse`, and hardcoded `'nina'`/`'devon'` IDs.
   - Consolidate per-page DB calls into single batched `db.query(surql`...`).collect()` calls where appropriate.
7. **Verify correctness, security, and performance**
   - Run `bun --config=/dev/null check` and `bun lint` across all touched files (do **not** run `bun fmt`).
   - Run all unit tests (`bun test ...`) after updating `src/framework/plugins/plugins.unit.test.ts` to match the thin `#database` exports.
   - Test **unauthenticated** vs **member** vs **admin** access:
     - Verify `password_hash` is never returned even by `SELECT * FROM user`.
     - Verify a member cannot update their own `is_admin`, `role`, or `status`.
     - Verify a member cannot edit/delete another user's post/thread/message/listing.
     - Verify anonymous requests cannot perform mutating actions (`401`/`403` from SurrealDB/action handler).
     - Verify `/_db/rpc` and `/_db/sql` are no longer reachable through Caddy.
   - Re-benchmark `/forum`, `/chat`, `/`, `/themes` (both `ab` through Caddy `:3000` and direct Bun `:3001`, plus raw DB latency) and compare against the baseline in Section 1.1. Note: also measure **without** `--watch --check` (production mode) so dev-watcher overhead isn't mistaken for database latency.

---

## 4. Open Trade-offs to Decide During Implementation

- **Authenticated session pooling vs. strict per-request session:** Start with **strict per-request `SurrealSession`** (lazily created on first DB query, closed in `finally` — zero state leakage, instant revocation). Only add a short-TTL bounded LRU session cache keyed by hashed token if authenticated load benchmarks show `newSession + use + authenticate` (~5 ms) is actually the bottleneck.
- **`authored` / `hosted` edges vs. record links only:** Prefer `record<user>` links on nodes (`author`, `host`, `seller`) for fast direct projections. Only keep `authored`/`hosted` edges if a unified cross-app activity feed needs graph traversal across tables — and if kept, populate them automatically via `DEFINE EVENT` so seeds and mutations never drift.
- **Anonymous demo UX:** Because hardcoded `'nina'`/`'devon'` IDs are being removed, decide whether seeded users should sign in via `/login` (with documented demo credentials from `Auth/seed.ts`) and keep public read views browsable signed-out.
- **SSR baseline optimization:** Because `/themes` (with zero DB queries) measured **137.7 rps** in dev (`--watch --check`), investigate SSR/icon/CSS rendering cost separately from SurrealDB if the target is significantly above 300+ rps end-to-end.
