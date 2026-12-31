# SurrealDB v4.0.2 Audit (Round 2): Get the App Out of the Way

This audit reviews the newly implemented SurrealDB refactor against one standard:

> **Pure SSR app, zero client DB access:** request → SurrealDB session → **one direct query returning the exact shape the view needs** → HTML. No JS joins, no field-by-field DTO coercion, no duplicated validation, no cargo-cult workarounds.

Every claim below was verified against the current files and live **SurrealDB v4.0.2** probes (isolated in-memory instance on port `18008` + live checks on `http://127.0.0.1:3000`). No application code or dev database data was modified.

---

## Executive Summary

### What the last refactor actually fixed (verified live)
- All **53** `.surql` files apply cleanly on a fresh DB.
- **Security wins that now pass live probes:**
  - `alice_impersonate_bob` → blocked (`[]`).
  - `guest_read_dm` → blocked (`[]`).
  - `alice_self_join_dm` (as `owner`) → blocked (`[]`).
  - `alice_overwrite_email_token_version` → blocked (unchanged).
  - `alice_unrevoke_session` → blocked (`revoked_at` stays set).
  - `suspended_alice_rejected_at_authenticate` → blocked (`Account is not active.`).
  - `revoked_token_rejected` → blocked (`Session revoked or expired.`).
  - `forum_reply_on_locked_thread` → blocked (`[]`).
  - `bad_signup_id` (invalid handle + `javascript:` avatar) → blocked.
  - `alice_ask_marketplace_q` and `alice_ask_event_q` → **now work** as real `SCHEMAFULL` tables.
- `SELECT *` in `src/app/` dropped to **2**; `toggleBagListing` duplication is fixed (re-exported from `Detail/api.ts`); `getCurrentUser()` and `getWorkspaceConfig()` are now memoized per request; `database.ts` has typed error checks + reconnect config; `Admin/Sessions/api.ts` now queries real `auth_session` rows.

### Why the app STILL feels bloated, ugly, and "too smart"
The hard numbers tell the whole story:

| Signal | Count | Meaning |
|---|---|---|
| `FULLTEXT` indexes defined | **17** | Maintained on every write across 10 tables... |
| `FULLTEXT` queries used (`@N@`) | **0** | **Not one query uses them.** |
| `string::contains(string::lowercase(...))` | **13** | Still doing full-table lowercase scans in queries. |
| `record::id(...)` projections in SQL | **0** | **Zero** queries ask SurrealDB for plain string IDs. |
| `idStr(...)` calls in `src/` | **461** | **Went UP** from 438. Every view unwraps `RecordId` by hand. |
| `RecordId` references in `src/` | **618** | DB wrapper type leaked across nearly every view. |
| `new RecordId('user', user.id)` | **87** | Manually rebuilding `$auth.id` 87 times. |
| `if (!user)` guards in `src/app/views/` | **121** | Largely duplicating DB `PERMISSIONS` in JS. |
| `IF count(SELECT id FROM ...)` toggles | **75** | Copy-pasted toggle SQL instead of 1 shared helper / DB function. |
| `SELECT [] AS ... FROM [];` hacks | **9** | Cargo-cult empty-query placeholders. |
| `normalize`/`toIso`/`toMs`/`isoDate`/`str` helpers | **32** | Re-coercing `SCHEMAFULL` columns field-by-field in JS. |
| `Date.now()` in `src/app/views/` | **16** | Computing IDs / expiries in JS instead of DB `time::now()`. |
| `FLEXIBLE` fields left in tables | **17** | Still embedding untyped JSON blobs. |
| `system-db` imports in `src/app/` | **12** | 10 seeds + `auth.ts` + `Admin/Users/api.ts`. |

---

## P0 — Two Live Bugs Still Present Right Now

### 1. Live server is STILL returning `403` on every DB route
- `GET /`, `/forum`, `/chat`, `/social`, `/hangouts`, `/marketplace`, `/events`, `/wiki`, `/login` → **`403 Forbidden`**. Only `/themes` returns `200`.
- `ps aux` shows the **same stale `surreal` PID `767`** (started without `--allow-guests`) still holding port `8004`, plus **7 orphaned `caddy` processes** (PIDs `768`, `959`, `6785`, `12986`, `53274`, `57274`, `58209`).
- Kill all stale `surreal`/`caddy`/`process-compose` processes before starting cleanly via `scripts/start.sh`.

### 2. `AUTHENTICATE` fails OPEN when `auth_session` row is missing or deleted (`src/app/tables/00_access.surql:136`)
```surql
IF $s != NONE AND (
  $s.revoked_at != NONE
  OR $s.expires_at <= time::now()
  OR $s.token_version != $auth.token_version
) {
  THROW 'Session revoked or expired.';
};
```
- **Live proof (both succeeded and returned `user:alice`):**
  1. `token_without_auth_session_row_still_accepted` → `{ ok: true, res: "user:alice" }`.
  2. `deleted_auth_session_row_fail_open` (after deleting the `auth_session` row) → `{ ok: true, res: "user:alice" }`.
- **Impact:** Anyone holding a JWT whose `auth_session` row was deleted (or failed to insert after `SIGNIN`) bypasses revocation entirely for 30 days.
- **Fix:** Fail **closed** (`IF $s == NONE OR $s.revoked_at != NONE OR ... { THROW ... }`).
  - Note: because `SIGNIN`/`SIGNUP` returns before the JWT `jti` exists, ensure `registerAuthSession` runs before exposing the token (or use an opaque server session ID / `auth_session` lookup checked via `AUTHENTICATE`), and also treat missing `jti` as invalid (`IF $token.jti == NONE { THROW ... }`).

---

## Core Architecture Critique: Stop Doing the Database's Job in JavaScript

### 1. Ask SurrealDB for the **exact view shape** — delete `idStr`, `Map` joins, and DTO mappers
Right now almost every loader fetches normalized fragments in 2 round trips, builds 2–5 `Map`/`Set`s, calls `idStr()` 461 times, and renames snake_case columns into camelCase in JS.

**Example — `Forum/ThreadList/api.ts` (currently 226 lines, 2 round trips, 2 `SELECT []` hacks, `readSet`, `savedSet`, `boardRows.find()`, JS `status` filter, JS `author_obj` remap, NO full-text search):**

Replace all of it with **one query** returning the exact shape (verified live on SurrealDB v4.0.2):
```surql
SELECT
  record::id(id) AS id,
  num,
  board.slug AS channel,
  kind,
  title,
  preview,
  updated_at,
  pinned,
  solved,
  votes,
  reply_count AS replyCount,
  author.{ id: record::id(id), name, avatar, illustrated } AS author,
  ->tagged->tag.label AS tags,
  (count(SELECT id FROM bookmarked WHERE in = $auth.id AND out = $parent.id) > 0) AS saved,
  ($auth != NONE AND count(SELECT id FROM read_state WHERE in = $auth.id AND out = $parent.id) = 0) AS unread
FROM forum_thread
WHERE ...
  AND title @1@ $q -- actually use the FULLTEXT BM25 index!
ORDER BY pinned DESC, updated_at DESC
LIMIT 100;
```
Live probe result from that exact pattern on v4.0.2:
```json
{
  "author": { "avatar": "", "id": "bob", "name": "Bob" },
  "channel": "general",
  "id": "t1",
  "saved": false,
  "title": "Bob Thread",
  "unread": true
}
```
No `RecordId`. No `idStr()`. No `Set`. No `Map`. No `SELECT [] AS ... FROM []`.

**Same exact problem in:**
- **`Social/api.ts` (296 lines):**
  - Line 149 fetches **every `follows` edge in the entire DB** (`SELECT in, out FROM follows;`) and counts with 2 `Map`s in JS instead of:
    `count(<-follows) AS followers, count(->follows) AS followingCount, ($auth.id IN <-follows<-user) AS following`
  - Lines 209–256 do **2 round trips + 4 `Map`/`Set`s** to glue `replies`, `poll`, `saved`, `liked` onto posts instead of inline subqueries on `social_post`.
- **`Hangouts/api.ts` (418 lines):**
  - Lines 174–291 (`mapRooms`) build **5 `Map`s** in JS after **2 round trips**, and lines 293–357 & 384–417 **duplicate the exact same giant query**. Inline `polls`, `messages`, `queue`, `moments`, `viewer_ids`, and reaction counts in one `SELECT`.
- **`Forum/OP/api.ts` (184 lines):**
  - Fetches raw `reacted` rows and aggregates in JS (`aggregateReactions`) instead of `GROUP BY emoji` in SurrealQL.
  - Uses 2 `SELECT [] AS id FROM [];` hacks (lines 109, 115) — unnecessary because `WHERE in = $auth.id` returns `[]` for guests.
  - Manually renames 10+ fields and reshapes `figure` / `code` objects in JS instead of projecting `{ src: figure_src, alt: figure_alt, caption: figure_caption } AS figure`.
- **`Admin/Users/api.ts` (783 lines), `Admin/Invites/api.ts`, `Admin/Sessions/api.ts`:**
  - Giant boolean-short-circuit `WHERE (${status} = 'all' OR ...)` soup.
  - 4–6 separate `SELECT count() ... GROUP ALL` statements instead of `GROUP BY` or clean conditional queries.
  - `listInvites` (`Invites/api.ts:227`) and `listSessions` (`Sessions/api.ts:202`) still call `Date.now()` in JS instead of projecting `(revoked_at != NONE OR expires_at <= time::now()) AS is_expired` straight from SurrealDB.

### 2. Stop writing `SELECT [] AS ... FROM [];` (9 occurrences)
Verified live on SurrealDB v4.0.2:
```surql
SELECT out FROM read_state WHERE in = $auth.id;
-- Guest session returns: []
```
Delete all 9 `SELECT [] AS ... FROM [];` branches across `Forum/{OP,Reply,ReadingBar,ThreadList,ContextPane}/api.ts`.

### 3. Actually use `$auth.id` instead of `new RecordId('user', user.id)` (87 occurrences) and redundant `if (!user)` checks (121 occurrences)
- For writes & user-scoped reads, SurrealDB **already knows who is logged in**: `$auth.id`!
- Stop passing `user.id` into `new RecordId('user', user.id)` 87 times. Write `WHERE in = $auth.id`, `WHERE owner = $auth.id`, `RELATE $auth.id->bookmarked->${target}`, `CREATE ... CONTENT { ..., author: $auth.id }`.
- Even better: if `author` has `VALUE $auth.id READONLY` (or `DEFAULT $auth.id`) on content tables, **you don't even pass `author` from JS at all!**
- For action handlers, you don't need both `getCurrentUser()` + `if (!user) return` *and* a DB `PERMISSIONS` rule — let the query fail with `NotAllowedError` / `AuthenticationError` (already mapped cleanly in `http.ts`!) and only call `getCurrentUser()` when the **UI or redirect** actually needs user profile fields.

### 4. Actually use the **17 `FULLTEXT` indexes** you're paying to maintain (0 currently used!)
You added `01_analyzers.surql` and 17 `FULLTEXT ANALYZER search_en BM25` indexes, **and zero queries use `@1@`!**
- `Forum/ThreadList/api.ts:137–139` still does `string::contains(string::lowercase(...))`.
- `Admin/Users/api.ts:684–688` still does `string::contains(string::lowercase(...))`.
- `src/app/lib/workspace.ts:120–124` still does `string::contains(string::lowercase(...))`.
Either switch these queries to `@1@` (and add `search::score(1)` ordering where useful) or remove unused `FULLTEXT` indexes so you aren't paying write overhead for nothing.

### 5. Stop duplicating validation & field coercion between JS and SurrealDB
SurrealDB `SCHEMAFULL` + `DEFINE FIELD ... ASSERT` + `VALUE` + `UNIQUE` indexes are your **single source of truth**. Delete the shadow JS layer:

- **`src/app/lib/auth.ts` (507 lines of auth glue):**
  - **Delete `extractTokenJti()`** (lines 61–75, manual `atob()` + `JSON.parse()` JWT decoding) if moving to opaque session tokens or SurrealDB-managed auth flow; otherwise move into `src/framework/database.ts` (1 place, not mixed with app code).
  - **Delete `sessionLabelFromRequest()`** (lines 116–144, 29 lines of `ua.includes(...)` browser sniffing) unless you actually display it (note `Admin/Sessions/api.ts` `listSessions()` doesn't even SELECT `label`!).
  - **Delete duplicate signup validation** (lines 351–361: email `@`, empty name, handle regex) — `00_access.surql:33–47` already validates all of it and throws clean messages! Just pass the input to `surrealSignUp()` and handle `AlreadyExistsError` / `ThrownError`.
  - **Delete duplicate password-length check** (lines 478–482) — enforce it in `systemSetUserPassword` / DB once.
  - **Delete `normalizeUser()`** (lines 85–114, 30 lines of `String(...)` / `Boolean(...)` / `row.x !== false` / `toIso()`) — `user` is `SCHEMAFULL` with defaults on every field! Project `record::id(id) AS id` in the `SELECT` and return the row directly.
  - **Fix `updateUserPassword()`** (lines 469–506) — currently runs **4 separate auth/DB round trips** (1. `getCurrentUser`, 2. `surrealSignIn` #1 to verify old password, 3. `systemSetUserPassword`, 4. `authenticateUser` -> `surrealSignIn` #2 + `UPDATE last_seen_at` + `registerAuthSession`). Keep it minimal (and notice `registerAuthSession` on line 395 hardcodes `token_version = 1` and runs 4 queries + JS `.slice(maxSessions)`!).
  - **Delete `toIso()`** (`auth.ts:51–59` and `workspace.ts:75–79`).

- **`src/app/lib/workspace.ts` (233 lines):**
  - **Delete `safePublicUrl()`** (lines 61–73) — define a shared `fn::is_safe_url($url)` in SurrealQL and use it in `00_access.surql`, `user.surql`, `admin_setting.surql`, `notification.surql`, and `blog_post.surql` (instead of copy-pasting that 140-char `string::starts_with(...)` expression 4+ times!).
  - **Delete the 20-line `.map()` coercion** in `listSettingRecords()` (lines 130–149) — `admin_setting` is `SCHEMAFULL`.
  - **Simplify `getWorkspaceConfig()`** (lines 184–226): currently selects all 16 metadata columns (labels, descriptions, icons, options, placeholders) just to build a `Map` and hand-parse `'true'` and `Number(...)`! Either select only `key, value` or store typed values (`value` union/object) in one single config document (`admin_config:main`) so reading config is **literally `SELECT * FROM ONLY admin_config:main`** — 1 row, 0 `Map`, 0 parsing!

- **`src/app/views/Admin/Users/api.ts` (783 lines):**
  - Lines 64–84 duplicate `name`, `email`, `handle`, and `password` validation already defined on `user` / `systemCreateMember`.
  - Lines 88–102 run a racy `SELECT id FROM user WHERE ...` pre-check before `CREATE` instead of catching `AlreadyExistsError` from the `UNIQUE` indexes!
  - Line 104 formats `joined` in JS instead of letting SurrealDB default `time::format(time::now(), '%b %Y')`.
  - Line 698–707 manually coerces every `MemberRow` column (`email`, `verified`, `is_admin`, `created_at`, `last_seen_at`, `active_sessions`) even though `user` is `SCHEMAFULL`.
  - Lines 755–780 do the exact same coercion again in `getMemberDetail()`.

- **`src/app/views/Forum/NewThreadDialog/api.ts` (118 lines):**
  - Lines 72–82 still run a racy `SELECT count() FROM forum_thread GROUP ALL` + `1497 + count` for `num` (use a sequence/ULID/auto ID or remove fake `#1497` numbering).
  - Lines 63–69 compute `preview` and `readMin` in JS instead of SurrealDB `VALUE` / computed fields on `forum_thread`.
  - Lines 76–80 do a separate round trip to look up `forum_board` by `slug` (inline `(SELECT VALUE id FROM forum_board WHERE slug = $channel LIMIT 1)[0]` right inside `CREATE`).
  - Lines 108–109 do `created[created.length - 1]` + `idStr(String(createdId))` instead of returning `record::id($t.id)`.

- **75 copy-pasted toggle blocks (`IF count(SELECT id FROM ...) > 0 { DELETE ... } ELSE { RELATE ... }`):**
  - Extract **one** tiny helper (or `fn::toggle_edge` / `fn::toggle_bookmark` / `fn::toggle_vote` in SurrealQL) so each action is 3 lines instead of 20.

### 6. `system-db.ts` is creeping back into `src/app/`
- `src/app/lib/auth.ts` imports `systemSetUserPassword` and `src/app/views/Admin/Users/api.ts` imports `systemCreateMember` and `systemSetUserPassword` — meaning **a view file now directly imports root DB access.**
- Even cleaner: keep **all** root-only credential operations inside `src/app/lib/auth.ts` (or a single `src/framework/credentials.ts`), and **never** import `system-db.ts` from any file in `src/app/views/`.

### 7. Minor schema / framework cleanups worth folding in
- **`00_access.surql:20–25`:** 6 separate `SELECT VALUE value FROM admin_setting:...` queries on every signup — collapses to **1** `SELECT * FROM ONLY admin_config:main` if you store workspace config as one typed record.
- **`core/auth_session.surql:20`:** Stores `label` (populated by 29 lines of User-Agent sniffing), yet `Admin/Sessions/api.ts` `listSessions()` doesn't even read or render it — either display it or drop it.
- **`database.ts:103–105`:** `isAuthRejection()` treats *every* `ThrownError` as an invalid session cookie. Only `AuthenticationError`, `InvalidSessionError`, and `AUTHENTICATE`-originated rejections should clear the cookie.
- **`database.ts:283–376`:** `surrealSignIn` and `surrealSignUp` duplicate 30 lines of identical session-setup/attach-to-context logic; extract one small helper.
- **`00_access.surql` `user` auth vs `src/app/lib/auth.ts`:** Consider whether `user` record IDs really need to be handle-keyed (`type::record('user', $norm_id)`) — using SurrealDB's native record IDs (`CREATE user CONTENT ...`) with `handle` as a `UNIQUE` indexed field removes the last `type::record(...)` in the entire codebase and lets users rename handles safely later.
- **Unify `fn::is_safe_url($url)`** to eliminate the 4+ copies of the long `string::starts_with(...)` URL check across `.surql` files and `workspace.ts`.
- **Replace `AccountMock/` (48 files)** or move it out of the repo root once you no longer need the legacy mock reference.

---

## Concrete "Thin App" Execution Order

1. **Fix runtime immediately:** Kill stale `surreal` PID `767` and orphaned `caddy` processes; restart via `scripts/start.sh` so port `8004` runs with `--allow-guests` and all routes return `200`.
2. **Fix the fail-open auth bug:** Change `00_access.surql:136` to fail closed (`$s == NONE OR ...`) and require `$token.jti != NONE`.
3. **Add `fn::is_safe_url($v)` + typed `admin_config:main` + `DEFAULT $auth.id` / `VALUE` fields** (e.g., `preview`, `read_min`, `joined`) and switch search queries to the existing 17 `FULLTEXT` `@1@` indexes (or drop unused ones).
4. **Stop converting shapes in JS (highest impact on code ugliness):**
   - Project `record::id(id) AS id`, camelCase aliases, nested objects (`author.{ ... }`, `{ ... } AS figure`), inline subqueries (`replies`, `poll`, `saved`, `unread`, `followers`, `followingCount`), and `GROUP BY` aggregations **directly in SurrealQL**.
   - Delete `SELECT [] AS ... FROM [];` (9 sites), `new RecordId('user', user.id)` (87 sites → `$auth.id`), redundant `if (!user)` guards, `normalizeUser()`, `toIso()`, `safePublicUrl()`, `Map`/`Set` join code in `Social/api.ts`, `Hangouts/api.ts`, `Forum/ThreadList/api.ts`, and `Forum/OP/api.ts`, and watch `idStr()` drop from **461 → ~20**.
5. **Shrink `auth.ts`, `workspace.ts`, and `Admin/Users/api.ts`:**
   - Remove duplicated JS validation (rely on `ASSERT`, `UNIQUE`, and typed SDK errors `AlreadyExistsError`, `ValidationError`, `ThrownError`).
   - Stop importing `system-db.ts` directly inside `src/app/views/Admin/Users/api.ts`.
   - Extract one tiny toggle helper to replace the 75 `IF count(SELECT id FROM ...)` blocks.
   - Replace `Date.now()` checks in `Admin/Invites/api.ts` and `Admin/Sessions/api.ts` with DB-computed booleans (`expires_at <= time::now()`).
6. **Re-benchmark after restart + cleanup:** Measure `/themes` (SSR floor), `/forum`, `/`, `/social`, `/chat`, and `/hangouts` with the thin queries vs before.
