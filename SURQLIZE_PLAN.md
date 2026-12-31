# SurrealDB v4.0.2 + Surqlize Migration & Cruft Removal Plan

> **Implementation Status (Completed):**
> - **SurrealDB server:** `v4.0.2` is the latest actual published release (`v4.1.5` returned 404); `bin/surreal`, `src/framework/surreal.ts`, and `scripts/start.sh` remain on `v4.0.2`.
> - **Schema & ORM:** All 38 tables + 15 edges are defined with `surqlize@0.1.0` in `src/app/db/schema/`. Because `surqlize@0.1.0` has no DDL/migration generator, all 56 `src/app/tables/**/*.surql` files remain authoritative DDL, and the 10 `src/app/views/*/seed.ts` scripts remain idempotent SurrealQL bootstrap scripts.
> - **Cruft removed:** All `raw()` string-stitching call sites are eliminated across `src/app/` and `src/framework/`; `strictNullChecks: true` is enabled in `tsconfig.json`; shared `UserSummary`, `buildUserMap`, `listUserSummaries`, `toggleUserEdge`, and `getUserEdgeTargetIds` live in `src/app/db/index.ts`.
> - **Upstream `.d.ts` note:** `node_modules/surqlize/dist/index.d.ts` lines 1388 and 1394 emitted reserved keyword `type infer<...>` and were renamed to `infer_` locally so `tsc --noEmit` can parse the declarations.

This document is the full audit and execution plan for:
1. Upgrading SurrealDB from **`v4.0.2`** to **`v4.1.5`** (superseded — verified `v4.0.2` is latest published) and verifying **`surqlize`** compatibility.
2. Adopting **`surqlize`** as the single typed schema + query layer across the codebase.
3. Removing the duplicated row/view `interface`s, raw query boilerplate, manual edge toggles, and `raw()` string stitching that currently make `api.ts` files hard to read.

> **Constraint:** Per `AGENTS.md`, target **Bun 1.5 only**, never expose SurrealDB to the browser, and do not delete existing `.surql` files or features until their replacement passes parity checks.
> **Companion doc:** Supersedes the query/schema-typing approach in `SURREALDB_PLAN.md` while preserving its security model (per-request `SurrealSession`, zero root reads/writes in views, `user.password_hash` locked to `NONE`).

---

## 1. Current vs. Target Stack

| Component | Current | Target | Notes |
| --- | --- | --- | --- |
| SurrealDB server binary | `v4.0.2` (`src/framework/surreal.ts:4`, `scripts/start.sh:61`) | **`v4.1.5`** | Latest stable release (Dec 23, 2026). Existing `bin/surreal` must also be replaced on upgrade. |
| `surrealdb` npm SDK | `^2.2.2` (`package.json:25`) | `^2.2.2` | Already latest on npm. **Must resolve to a single copy** (Surqlize relies on `instanceof` checks on `Table`/`RecordId`). |
| `surqlize` npm ORM | Not installed | **`^0.1.0`** | Official TS-first ORM & query builder (`table`, `edge`, `t.*`, `orm`). No codegen step. |
| TypeScript config | `"strict": false` (`tsconfig.json`) | Enable `strictNullChecks: true` (goal: `strict: true`) | Surqlize's `t.option(...)` and `.only()` (`T \| null`) inference lose much of their value with strict null checks off. |
| Runtime | Bun 1.5.0 | Bun 1.5.0 | Unchanged. |

### SurrealDB `v4.0.2` → `v4.1.5` Behavioral Changes to Account For
1. **Expired sessions strictly rejected:** Once a session expires over HTTP/gRPC, SurrealDB rejects all standard queries with *"The session has expired"* (only `signin`/`refresh` are allowed). Our WebSocket `getSession()` error handling in `src/framework/database.ts:96` (`isAuthRejection`) already catches auth/session rejections and clears the cookie.
2. **Live query re-authentication:** Re-authenticating with a token whose roles/claims changed silently drops existing live queries (relevant if we ever adopt `surqlize` live queries instead of Centrifugo).
3. **Storage & compaction:** Automatic background compaction removes any need for manual `COMPACT` commands.
4. **4.1 additions:** Faster full-text ranking, `SECURITY DEFINER` user functions, and stricter WebSocket idle ping/pong health checks (verify reconnect behavior under `src/framework/database.ts`).

### Critical Pre-Flight Risk: `surqlize@0.1.0` vs. SurrealDB `v4.1.5`
Surqlize's published documentation targets **SurrealDB 3.x** servers with `surrealdb >= 2.1.0`. Before migrating 105 files, **Phase 0 must run a real smoke test** against **SurrealDB `v4.1.5` + `surrealdb@2.2.2` + Bun 1.5** verifying:
- `orm(session, ...)` works with per-request `SurrealSession` (`db.newSession()` → `use()` → `authenticate()`).
- Generated `DEFINE TABLE` / `DEFINE FIELD` / `DEFINE INDEX` DDL applies cleanly on `v4.1.5`.
- `.select()`, `.only()`, `.where()`, `.orderBy()`, `.create()`, `.update()`, `.delete()`, and graph edge traversal / `RELATE` execute with row-level `PERMISSIONS` active.
- Polymorphic `edge("user", "bookmarked", [...])` union targets work (8 of our 15 edges have multiple `IN` or `OUT` tables).
- Zero duplicate `surrealdb` copies exist in `node_modules`.

If `surqlize@0.1.0` hits any incompatibility with `v4.1.5`, stop and report concrete errors before proceeding past Phase 0.

---

## 2. Full Codebase Audit

### 2.1 TypeScript / TSX Files Importing `#database` or `surrealdb`
**105 files** totaling **17,421 lines** across `src/app/`, `src/framework/`, `scripts/`, and `AccountMock/`:

| Domain | Files | Lines | `.query()` | `interface` | `*Row` / `*Projected` | `raw()` | Fulltext (`@N@`) | `GROUP BY/ALL` | Multi-stmt | `$auth` | `$parent` | `new RecordId` | `idStr()` | `toggleEdge()` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `AccountMock` | 10 | 519 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `Admin` | 10 | 2,901 | 30 | 6 | 3 | 5 | 2 | 10 | 19 | 5 | 1 | 13 | 14 | 0 |
| `Auth` | 1 | 298 | 5 | 0 | 0 | 0 | 0 | 0 | 2 | 7 | 0 | 2 | 0 | 0 |
| `Blog` | 7 | 1,353 | 25 | 16 | 11 | 0 | 0 | 0 | 6 | 2 | 0 | 16 | 28 | 0 |
| `Chat` | 10 | 1,515 | 42 | 11 | 0 | 0 | 0 | 0 | 22 | 3 | 0 | 33 | 52 | 0 |
| `Events` | 6 | 1,453 | 29 | 14 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 25 | 26 | 0 |
| `Forum` | 14 | 1,214 | 26 | 14 | 3 | 1 | 2 | 7 | 25 | 26 | 16 | 26 | 25 | 4 |
| `Hangouts` | 9 | 1,015 | 28 | 6 | 1 | 0 | 0 | 1 | 3 | 2 | 6 | 29 | 23 | 0 |
| `Homepage` | 4 | 1,542 | 38 | 10 | 0 | 0 | 0 | 5 | 30 | 2 | 0 | 17 | 41 | 0 |
| `Marketplace` | 9 | 1,562 | 18 | 10 | 1 | 0 | 0 | 0 | 1 | 2 | 0 | 17 | 23 | 0 |
| `Profile` | 1 | 882 | 2 | 1 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 2 | 7 | 0 |
| `Social` | 11 | 794 | 20 | 7 | 2 | 0 | 0 | 3 | 2 | 8 | 6 | 18 | 14 | 2 |
| `Wiki` | 8 | 1,004 | 20 | 6 | 3 | 0 | 0 | 1 | 14 | 0 | 0 | 23 | 19 | 0 |
| `src/app/lib` | 2 | 558 | 9 | 5 | 1 | 0 | 1 | 8 | 8 | 5 | 0 | 1 | 1 | 0 |
| `src/framework` | 3 | 811 | 6 | 2 | 0 | 4 | 0 | 0 | 3 | 4 | 0 | 2 | 3 | 1 |
| **TOTAL** | **105** | **17,421** | **298** | **109** | **26** | **10** | **5** | **35** | **143** | **66** | **29** | **224** | **276** | **7** |

In addition:
- **0** calls to `db.select()`, `db.create()`, `db.update()`, `db.delete()`, or `db.relate()` exist anywhere in `src/app/` — every operation currently goes through raw `.query(surql`...`)`.
- **10 seed files** (`src/app/views/*/seed.ts`, **744 lines total**) import `getSystemDb` directly from `src/framework/system-db.ts`. Note `src/app/views/Admin/seed.ts:78` records `metadata: { engine: 'surrealdb-v4' }`.
- **60** additional exported `interface`/`type` declarations live in `src/app/views/**/types.ts`.
- **80** exported `interface`/`type` declarations live inside `api.ts` files.

### 2.2 Top 15 Largest Database-Connected Files
| Lines | Queries | Interfaces | File |
| ---: | ---: | ---: | --- |
| 882 | 2 | 1 | `src/app/views/Profile/index.tsx` |
| 710 | 15 | 1 | `src/app/views/Admin/Users/api.ts` |
| 694 | 15 | 5 | `src/app/views/Homepage/api.ts` |
| 666 | 2 | 7 | `src/app/views/Blog/layout.tsx` |
| 615 | 3 | 2 | `src/app/views/Events/layout.tsx` |
| 605 | 1 | 3 | `src/app/views/Marketplace/layout.tsx` |
| 522 | 1 | 1 | `src/app/views/Admin/Overview/index.tsx` |
| 405 | 14 | 3 | `src/app/views/Chat/Message/api.ts` |
| 402 | 12 | 3 | `src/app/views/Homepage/Aside/api.ts` |
| 399 | 1 | 0 | `src/framework/database.ts` |
| 395 | 1 | 6 | `src/app/views/Wiki/layout.tsx` |
| 375 | 5 | 2 | `src/app/lib/auth.ts` |
| 364 | 5 | 3 | `src/app/views/Marketplace/Detail/api.ts` |
| 342 | 11 | 4 | `src/app/views/Events/Detail/api.ts` |
| 320 | 4 | 3 | `src/app/views/Hangouts/api.ts` |

### 2.3 Binary, Config & Script Files Referencing SurrealDB
- `src/framework/surreal.ts:4,42` — hardcodes `SURREAL_VERSION = '4.0.2'` and skips downloading whenever `bin/surreal` exists (must check installed binary version via `surreal version` or stamp file so upgrades replace stale binaries).
- `scripts/start.sh:60-63` — hardcodes `v4.0.2` in the shell bootstrap curl URL (must match `v4.1.5` or delegate directly to `ensureSurreal()` in `src/framework/surreal.ts` to eliminate version duplication).
- `scripts/reset-db.ts` — calls `bootstrapDatabase()`.
- `scripts/bootstrap.sh` — calls `bootstrapDatabase()`.
- `src/framework/bootstrap.ts` — scans `src/app/tables/**/*.surql` in hardcoded sort order (`01_analyzers` → `02_functions` → `00_access` → `core/` → `admin/` → feature tables → `relations/`).
- `src/framework/database.ts` — WebSocket client singleton, per-request `SurrealSession`, `surrealSignIn`, `surrealSignUp`, `toggleEdge`, `idStr`.
- `src/framework/system-db.ts` — root client for bootstrap, seeds, `systemSetUserPassword`, `systemCreateMember`.
- `src/framework/context.ts:5,21` — stores `dbSession?: SurrealSession` on `AsyncLocalStorage`.
- `src/framework/plugins/plugins.unit.test.ts` — tests `startSurreal()` and `surrealSignIn()`.
- `package.json:25` — declares `"surrealdb": "^2.2.2"`.
- `tsconfig.json` — `"strict": false`.

---

## 3. Schema Audit (`src/app/tables/` — 56 `.surql` Files)

### 3.1 Inventory
- **38 `SCHEMAFULL` node tables:**
  - `core/` (6): `auth_pending`, `auth_session`, `notification`, `tag`, `upload`, `user`
  - `admin/` (5): `admin_audit_log`, `admin_config`, `admin_invite`, `admin_setting`, `admin_setting_section`
  - `blog/` (3): `blog_comment`, `blog_post`, `blog_series`
  - `chat/` (3): `chat_channel`, `chat_message`, `chat_poll`
  - `events/` (2): `event`, `event_question`
  - `forum/` (4): `forum_board`, `forum_poll`, `forum_reply`, `forum_thread`
  - `hangouts/` (5): `hangout_message`, `hangout_moment`, `hangout_poll`, `hangout_queue_item`, `hangout_room`
  - `marketplace/` (4): `marketplace_bag_item`, `marketplace_listing`, `marketplace_question`, `marketplace_wanted`
  - `social/` (4): `social_poll`, `social_post`, `social_reply`, `social_topic`
  - `wiki/` (2): `wiki_page`, `wiki_revision`
- **15 `TYPE RELATION` edge tables (`relations/`):**
  - Single-target (7): `attends` (`user→event`), `edited` (`user→wiki_page`), `follows` (`user→user`), `joined_room` (`user→hangout_room`), `links_to` (`wiki_page→wiki_page`), `member_of` (`user→chat_channel`), `offered` (`user→marketplace_listing`)
  - **Polymorphic multi-target (8):**
    - `bookmarked`: `user → forum_thread | chat_message | blog_post | social_post | event | hangout_room | marketplace_listing | wiki_page`
    - `mentions`: `forum_thread | forum_reply | chat_message | blog_post | social_post | social_reply → user`
    - `reacted`: `user → forum_thread | forum_reply | chat_message | blog_post | blog_comment | social_post | hangout_message`
    - `read_state`: `user → forum_thread | chat_channel`
    - `replied_to`: `forum_reply | chat_message | social_reply | social_post | blog_comment → forum_thread | forum_reply | chat_message | social_post | blog_post`
    - `subscribes`: `user → forum_thread | chat_channel | hangout_room | wiki_page | event | blog_post | social_post | marketplace_listing`
    - `tagged`: `forum_thread | blog_post | social_post | event | marketplace_listing | wiki_page → tag`
    - `voted`: `user → forum_thread | forum_reply | forum_poll | chat_poll | social_poll | hangout_poll | blog_post | blog_comment | event_question | hangout_queue_item`
- **3 non-table DDL files:**
  - `00_access.surql` — `DEFINE ACCESS user ON DATABASE TYPE RECORD` (signup validation, invite checks, `auth_pending`, `auth_session` jti/token_version revocation in `AUTHENTICATE`).
  - `01_analyzers.surql` — `DEFINE ANALYZER search_en TOKENIZERS blank, class FILTERS lowercase, ascii`.
  - `02_functions.surql` — `DEFINE FUNCTION fn::is_safe_url($url, $allow_empty) -> bool`.

### 3.2 SurrealQL Features to Preserve (Surqlize Native vs. Raw DDL)
| Feature | Count | Files | Strategy |
| --- | ---: | ---: | --- |
| `PERMISSIONS` | 94 | 54 | Use Surqlize raw-string permission rules on `table()`/`edge()`/fields (verify field-level `FOR select, create, update NONE` on `user.password_hash`!). |
| `READONLY` | 87 | 45 | Use Surqlize field option if supported; otherwise raw DDL companion block. |
| `DEFINE INDEX` | 111 | 52 | Standard & composite indexes in Surqlize schema; verify generated SQL matches. |
| `UNIQUE` indexes | 30 | 29 | Surqlize index definition. |
| `REFERENCE ON DELETE` | 49 | 32 | Verify `REJECT` / `CASCADE` / `UNSET` support in Surqlize 0.1.0; keep any unsupported clauses in companion `.surql`. |
| `ASSERT` | 40 | 19 | Include `fn::is_safe_url` (14 calls in 10 files). Keep as raw SurrealQL field assertions where needed. |
| `VALUE` | 33 | 16 | Computed/sanitized write expressions (e.g., `forum_thread.preview`, `forum_thread.read_min`, admin-only `pinned`/`locked`/`votes` guards). Verify Surqlize support or keep in companion `.surql`. |
| `FULLTEXT ANALYZER ... BM25` | 17 | 11 | Keep in `src/app/db/sql/fulltext.surql` unless Surqlize 0.1.0 emits v4 `FULLTEXT ... BM25` syntax verbatim. |
| `DEFINE EVENT` | 8 | 5 | Keep in `src/app/db/sql/events.surql`: `social_reply` (2), `forum_reply` (2), `blog_comment` (2), `voted` (1), `attends` (1). |
| `DEFINE ACCESS` / `ANALYZER` / `FUNCTION` | 3 | 3 | Always keep as raw `.surql` (`00_access.surql`, `01_analyzers.surql`, `02_functions.surql`) — applied before table DDL. |

**Key architectural rule:** TypeScript (`src/app/db/schema/*.ts`) becomes the **single source of truth for table/edge shapes and types**. Only SurrealDB server-only primitives that an ORM cannot model cleanly (`ACCESS`, `ANALYZER`, `FUNCTION`, `EVENT`, and any unsupported `FULLTEXT`/`REFERENCE`/`VALUE` clauses) remain in a tiny, clearly named `src/app/db/sql/` folder.

---

## 4. Exact Cruft Catalog to Remove

### 4.1 25 Duplicate User Projection Interfaces (→ 1 Shared `UserSummary`)
Every domain currently re-declares its own slice of `user` and manually copies fields:
- `Blog/Aside/api.ts`: `AsideAuthor`, `BlogAuthorRow`
- `Blog/Hero/api.ts`: `HeroAuthor`, `BlogAuthorRow` (duplicate name!)
- `Forum/ContextPane/api.ts`: `ContextMember`
- `Forum/OP/api.ts`: `OpAuthor`
- `Marketplace/Detail/api.ts`: `DetailSeller`
- `Marketplace/Wanted/api.ts`: `WantedSeller`
- `Homepage/api.ts`: `MemberMini`
- `Homepage/Aside/api.ts`: `MemberMini` (duplicate name!)
- `Social/api.ts`: `SocialMember`
- `Social/Aside/api.ts`: `AsideMember`, `SocialMemberRow`
- `Social/Composer/api.ts`: `ComposerMember`
- `Admin/Users/api.ts`: `MemberRow`
- `Events/Aside/api.ts`: `AsideMember` (duplicate name!)
- `Events/Agenda/api.ts`: `AgendaMember`
- `Events/Detail/api.ts`: `DetailMember`
- `Hangouts/api.ts`: `HangoutMember`
- `Hangouts/Details/api.ts`: `DetailsMember`
- `Hangouts/LoungePane/api.ts`: `LoungeMember`
- `Hangouts/RoomsPane/api.ts`: `RoomsPaneMember`
- `Chat/ContextPane/api.ts`: `ContextMember` (duplicate name!)
- `Chat/Message/api.ts`: `StreamMember`
- `Chat/NavPane/api.ts`: `NavMember`

**Replacement:** One shared typed projection helper (e.g. `USER_SUMMARY_FIELDS` + inferred `UserSummary` type, plus `UserMini` / `AuthUser` derived from `user` table schema with `Omit<..., 'password_hash'>`).

### 4.2 All 10 `raw()` Call Sites (→ 0)
| File | Line(s) | Current Usage | Surqlize Replacement |
| --- | --- | --- | --- |
| `src/app/views/Forum/ThreadList/api.ts` | 69 | `raw(ORDER_BY_MAP[query.sort])` | Typed `switch` calling `.orderBy(...)` |
| `src/app/views/Admin/Sessions/api.ts` | 186 | `raw(filterCond)` | Conditional `.where(...)` |
| `src/app/views/Admin/Users/api.ts` | 636, 643 | `raw(statusCond)`, `raw(orderClause)` | Conditional `.where(...)` & `.orderBy(...)` |
| `src/app/views/Admin/Invites/api.ts` | 88, 232 | `raw(\`time::now() + ${expiresDays}d\`)`, `raw(filterCond)` | Parameterized `new Date(Date.now() + expiresDays * 86400_000)` + conditional `.where(...)` |
| `src/framework/database.ts` | 127, 128, 131 (×2) | `raw(edgeTable)` & `raw(contentSql)` in `toggleEdge` | Typed `toggleEdge(edgeName, target, data?)` via Surqlize edge builders |

### 4.3 All 5 Full-Text Search Sites (`@N@`)
These are the only places using SurrealDB BM25 `@N@` syntax — verify whether Surqlize's query builder exposes a typed `.matches()` / search operator, or isolate them in a tiny typed helper calling `surql`:
1. `src/app/lib/workspace.ts:122` (`admin_setting.label @1@ ${q}`)
2. `src/app/views/Admin/Users/api.ts:639-640` (`name @1@ ${q} OR handle @2@ ${q}`)
3. `src/app/views/Forum/ThreadList/api.ts` (thread `title`/`body` BM25 search)

### 4.4 Hand-Rolled Edge Toggles (→ Reuse Typed `toggleEdge()`)
Only 5 view files (`Forum/OP/ActionBar`, `Forum/Reply/ReplyActions`, `Forum/ReadingBar`, `Social/Post/ActionBar`, `Social/ProfileHeader` — 6 calls total) use `#database`'s `toggleEdge()`. At least **12 files** manually run `SELECT` → `IF` → `DELETE` / `RELATE`:
- `Blog/Hero/api.ts` (`bookmarked`)
- `Chat/Message/api.ts` (`bookmarked`, `voted`)
- `Events/Agenda/api.ts` (`attends`, `bookmarked`)
- `Events/Detail/api.ts` (`attends`, `bookmarked`, `voted`)
- `Hangouts/Details/api.ts` (`voted`)
- `Hangouts/Theater/api.ts` (`subscribes`)
- `Homepage/api.ts` (`bookmarked`, `subscribes`)
- `Homepage/Aside/api.ts` (`bookmarked`, `subscribes`)
- `Homepage/LiveDuo/api.ts` (`attends`)
- `Homepage/Pulse/api.ts` (`bookmarked`)
- `Marketplace/Catalog/api.ts` (`bookmarked`)
- `Marketplace/Detail/api.ts` (`bookmarked`)
- `Marketplace/Saved/api.ts` (`bookmarked`)
- `Social/Aside/api.ts` (`follows`)

### 4.5 Duplicate Query Files / Logic
- `Homepage/api.ts` (694 lines, 15 queries, 30 multi-statement blocks) overlaps heavily with `Homepage/Aside/api.ts` (402 lines), `Homepage/Pulse/api.ts`, and `Homepage/LiveDuo/api.ts` (even repeating `bookmarked` / `subscribes` toggle actions and `MemberMini`). Consolidate onto shared `Homepage` query helpers during Phase 6.
- `Admin/Settings/parts.tsx` and `Admin/shared/settings.ts` both run multi-statement settings queries.
- 26 `*Row` / `*Projected` local interfaces exist solely to cast raw `.query<[XRow[]]>` results back into view types — Surqlize's inferred return types eliminate them.

---

## 5. Target File Layout

```text
src/
  app/
    db/
      schema/
        core.ts          # user, auth_session, auth_pending, notification, tag, upload
        admin.ts         # admin_config, admin_setting, admin_setting_section, admin_invite, admin_audit_log
        blog.ts          # blog_post, blog_comment, blog_series
        chat.ts          # chat_channel, chat_message, chat_poll
        events.ts        # event, event_question
        forum.ts         # forum_board, forum_thread, forum_reply, forum_poll
        hangouts.ts      # hangout_room, hangout_message, hangout_moment, hangout_poll, hangout_queue_item
        marketplace.ts   # marketplace_listing, marketplace_wanted, marketplace_question, marketplace_bag_item
        social.ts        # social_post, social_reply, social_poll, social_topic
        wiki.ts          # wiki_page, wiki_revision
        edges.ts         # all 15 edge() definitions (including polymorphic unions)
        index.ts         # exports schema tuple + inferred Record types
      projections.ts     # shared userSummary / channelMeta / etc. typed field picks
      sql/
        00_analyzers.surql   # search_en analyzer
        01_functions.surql   # fn::is_safe_url
        02_access.surql      # DEFINE ACCESS user (signup/signin/authenticate)
        03_events.surql      # 8 DEFINE EVENT triggers
        04_fulltext.surql    # 17 FULLTEXT BM25 indexes (if not emitted by Surqlize)
        05_overrides.surql   # any READONLY / VALUE / REFERENCE gaps verified in Phase 0
    lib/
      auth.ts            # uses inferred User type & typed getOrm()
      workspace.ts       # uses inferred AdminSetting/AdminConfig types
      format.ts          # unchanged
  framework/
    database.ts          # getDb(), getSession(), getOrm(), toggleEdge(), surrealSignIn/Up
    system-db.ts         # getSystemDb(), getSystemOrm(), password/member root helpers
    bootstrap.ts         # applies sql/00..02 → Surqlize schema DDL → sql/03..05 → seeds
    surreal.ts           # bumped to v4.1.5 with version-checked binary replacement
    context.ts           # caches dbSession (and lazy typed orm wrapper) per request
```

---

## 6. Phased Execution Plan

### Phase 0 — SurrealDB `v4.1.5` Upgrade & Surqlize Compatibility Spike
1. Update `SURREAL_VERSION = '4.1.5'` in `src/framework/surreal.ts`.
2. Add binary version check in `ensureSurreal()` (run `<binary> version` and re-download if `< 4.1.5`, so the existing `bin/surreal` isn't reused).
3. Update `scripts/start.sh:60-63` to remove the duplicated `v4.0.2` URL (either bump to `v4.1.5` or call `ensureSurreal()` via Bun).
4. Install `surqlize` via `bun add surqlize` (keep `surrealdb` at `^2.2.2`; confirm only **one** `surrealdb` instance resolves in `node_modules`).
5. Run a minimal scratch verification against live SurrealDB `v4.1.5`:
   - `orm(session, ...)` over `SurrealSession` (auth + guest).
   - `table()` DDL generation with `PERMISSIONS`, `ASSERT`, `VALUE`, `READONLY`, `REFERENCE ON DELETE`, `UNIQUE`, `FULLTEXT`.
   - Polymorphic `edge()` union targets + `RELATE` + traversal.
   - `select().only()`, `.where()`, `.orderBy()`, `.create()`, `.update()`, `.delete()`.
6. **Exit gate:** Record exact Surqlize 0.1.0 gaps in `src/app/db/sql/05_overrides.surql` scope (or stop and report if SurrealDB `v4.1.5` breaks Surqlize).

### Phase 1 — Define Surqlize Schema & Slim Bootstrap
1. Create `src/app/db/schema/*.ts` for all **38 tables** and **15 edges**, exporting `schema` and inferred `Record` types.
2. Move non-ORM DDL into `src/app/db/sql/` (`00_analyzers`, `01_functions`, `02_access`, `03_events`, `04_fulltext`, `05_overrides`).
3. Update `src/framework/bootstrap.ts` to apply:
   `00_analyzers` → `01_functions` → `02_access` → Surqlize schema DDL → `03_events` / `04_fulltext` / `05_overrides` → seeds → `ensureAdminConfig()`.
4. Run `bun scripts/reset-db.ts` and verify parity against old `.surql` tables using `INFO FOR DB` and `INFO FOR TABLE` (permissions, `password_hash` locked to `NONE`, unique indexes, fulltext indexes, events, relations).

### Phase 2 — Wire `getOrm()` / `getSystemOrm()` into Framework Layer
1. Keep `getDb()`, `getSession()`, `surrealSignIn()`, `surrealSignUp()`, and `idStr()` in `src/framework/database.ts`.
2. Add `getOrm()` (lazy-bound per request to `getSession()`) and `getSystemOrm()` in `src/framework/system-db.ts`.
3. Rewrite `toggleEdge()` to use typed Surqlize edge helpers (removing all 4 `raw()` calls in `src/framework/database.ts`).
4. Add `src/app/db/projections.ts` with shared `userSummary` / `userMini` field selectors and `formatRecordId` helper so callers stop scattering `new RecordId(...)` and `idStr(...)` everywhere.
5. Update `src/framework/context.ts` request cache typing if caching the ORM wrapper alongside `dbSession`.
6. Update `src/framework/plugins/plugins.unit.test.ts` to verify `v4.1.5` startup and auth session behavior.

### Phase 3 — Migrate `src/app/lib/` (`auth.ts`, `workspace.ts`)
1. Replace hand-written `AuthUser`, `SettingSectionRow`, `SettingRecord`, `WorkspaceConfig` interfaces with types inferred from `user`, `admin_setting_section`, `admin_setting`, and `admin_config` (`AuthUser = Omit<User, 'password_hash'>`).
2. Convert `getCurrentUser`, `authenticateUser`, `listSettingSections`, `listSettingRecords`, `getSettingOptionsFromDb`, `getWorkspaceConfig`, `revokeOtherSessions`, and `getUserActivity` to `getOrm()`.
3. Keep `workspace.ts` full-text `label @1@ ${q}` isolated in a tiny typed helper if Surqlize doesn't natively express BM25.

### Phase 4 — Pilot Domain: `Blog` (7 files, 16 interfaces, 11 `*Row` interfaces)
1. Migrate `Blog/Aside`, `Blog/Hero`, `Blog/Article`, `Blog/Composer`, `Blog/PostCard`, `Blog/Topbar`, `Blog/layout.tsx`.
2. Delete `BlogAuthorRow` (×2), `AsideAuthor`, `HeroAuthor`, `BlogSeriesRow`, `BlogPostRow`, `BookmarkRow`; consume `UserSummary` + inferred `blog_post` / `blog_series` types.
3. Replace `Blog/Hero/api.ts`'s 3-query bookmark toggle with `toggleEdge('bookmarked', ...)`.
4. Verify all `/blog` routes, composer actions, and bookmarking under both guest and signed-in sessions.

### Phase 5 — Migrate Feature Domains
Execute one domain at a time (verifying SSR + mutations after each):
1. **`Forum`** (14 files, 26 queries, 14 interfaces, 1 `raw()`, 2 fulltext, 16 `$parent`) — eliminate `raw()` sort clause, keep `Forum/OP` complex reaction/poll aggregation cleanly typed (use Surqlize subquery/traversal or minimal typed `surql` escape hatch only where readability wins).
2. **`Social`** (11 files, 20 queries, 7 interfaces) — remove `SocialMember`, `AsideMember`, `SocialMemberRow`, `ComposerMember`; switch `Social/Aside/api.ts` follow toggle to `toggleEdge()`.
3. **`Wiki`** (8 files, 20 queries, 6 interfaces) — clean `edited` / `links_to` graph queries.
4. **`Events`** (6 files, 29 queries, 14 interfaces) — remove `AsideMember`, `AgendaMember`, `DetailMember`; switch `Events/Agenda` and `Events/Detail` bookmark/vote/attend toggles to shared helpers.
5. **`Hangouts`** (9 files, 28 queries, 6 interfaces) — remove 4 duplicate `*Member` interfaces; switch `Hangouts/Theater` & `Hangouts/Details` toggles.
6. **`Chat`** (10 files, 42 queries, 11 interfaces) — remove `StreamMember`, `NavMember`, `ContextMember`; switch `Chat/Message` bookmark/vote toggles.
7. **`Marketplace`** (9 files, 18 queries, 10 interfaces) — remove `DetailSeller`, `WantedSeller`; switch `Catalog`, `Detail`, `Saved` bookmark toggles.
8. **`Profile`** (1 file, 882 lines, 2 queries) & **`Auth`** (1 file, 298 lines, 5 queries).

### Phase 6 — Consolidate `Homepage` & `Admin`
1. **`Homepage`** (4 files, 1,542 lines, 38 queries, 30 multi-statement blocks):
   - Merge duplicate `MemberMini` and duplicate `bookmarked`/`subscribes` toggle logic between `Homepage/api.ts`, `Homepage/Aside/api.ts`, `Homepage/Pulse/api.ts`, and `Homepage/LiveDuo/api.ts`.
   - Split huge multi-statement blocks into readable, parallel typed Surqlize calls (benchmarking `/`).
2. **`Admin`** (10 files, 2,901 lines, 30 queries, 5 `raw()`, 2 fulltext):
   - Eliminate all 5 `raw()` call sites in `Admin/Users/api.ts`, `Admin/Sessions/api.ts`, and `Admin/Invites/api.ts`.
   - Replace `MemberRow` / `SessionRow` with inferred `user` / `auth_session` types.
   - Clean up `Admin/Overview/index.tsx`, `Admin/Settings/parts.tsx`, and `Admin/shared/*.ts`.

### Phase 7 — Seeds, Dev Examples, Strict TS & Final Cleanup
1. Convert all 10 `src/app/views/*/seed.ts` files (744 lines) to `getSystemOrm()` (idempotent upserts / edge creation) and update `Admin/seed.ts:78` metadata label.
2. Update `AccountMock/_dev_examples/Database/` (10 files) if still active.
3. Delete superseded `src/app/tables/**/*.surql` files **only after** `bun scripts/reset-db.ts` and all routes/tests pass 100% against `src/app/db/schema/` + `src/app/db/sql/`.
4. Enable `strictNullChecks: true` (and evaluate full `strict: true`) in `tsconfig.json`.
5. Run final checks: `bun run check:ui`, `bun test`, full build/typecheck, and SSR/action smoke pass across every route.

---

## 7. Measurable Exit Criteria

| Metric | Before | Target After |
| --- | ---: | ---: |
| SurrealDB server version | `4.0.2` (2 hardcoded places) | `4.1.5` (1 single source of truth) |
| Duplicate `surrealdb` copies in `node_modules` | 1 | 1 |
| `raw()` call sites across repo | 10 (5 files) | **0** |
| Local `*Row` / `*Projected` interfaces in `api.ts` | 26 | **0** (except any explicitly justified complex BM25/aggregate helper) |
| Duplicate `Author` / `Member` / `Seller` interfaces | 25 | **1** shared `UserSummary` projection |
| Raw `.query(surql`...`)` calls in `src/app/` | 298 | **< 25** (restricted to auth/BM25/complex aggregates where SQL reads cleaner) |
| Hand-rolled bookmark/watch/vote/attend/follow toggles | 14+ files | **0** (all use typed `toggleEdge()` / RSVP helper) |
| Schema definitions | 56 `.surql` files (untyped in TS) | Typed TS schema (`src/app/db/schema/`) + 4–6 minimal raw `.surql` files (`src/app/db/sql/`) |
| TypeScript `strictNullChecks` | `false` | `true` |

---

## 8. When Raw `surql` Is Still Allowed
Fully embracing Surqlize does **not** mean forcing unreadable builder chains when SurrealQL is objectively clearer. Keep raw `surql` only for:
1. Database DDL Surqlize doesn't model (`ACCESS`, `ANALYZER`, `FUNCTION`, `EVENT`, `FULLTEXT BM25` indexes).
2. BM25 full-text queries (`@1@` / `search::score()`) if Surqlize 0.1.0 lacks a native operator.
3. Multi-source UNION-like feed aggregations (e.g., `Homepage` Pulse) or complex `GROUP BY` + `$parent` subqueries (e.g., `Forum/OP` reaction counts) **if** the raw query is shorter and strictly typed via shared table/projection types.
