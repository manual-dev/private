# Async Data Fetching & Query Batching Plan

## Goal

Move away from top-level data fetching and prop drilling across views by letting each self-contained async SSR component read its own route params/query from `AsyncLocalStorage` (`getContext()`) and fetch its own data directly from `rqlite`—while automatically collecting all concurrent `sql` calls during a render tick into **one HTTP fetch** to `rqlite`.

## Core Principles

1. **Batch at the database layer, not in components.**
   - Components write normal `await sql\`...\`` calls (via colocated `queries.ts` files).
   - `src/framework/database.ts` batches every concurrent `sql` call in the current render tick into a single `POST /db/request?associative` request.
   - `src/framework/jsx.ts` already resolves sibling async components concurrently with `Promise.all`, so sibling components automatically land in the same microtask batch.

2. **Components read route state from request context instead of receiving drilled props.**
   - `getContext()` (`src/framework/context.ts`) already exposes `request` (URL/search params) and `params` (route params like `:id`) anywhere inside an async SSR render via `AsyncLocalStorage`.
   - Page views (`index.tsx`, `Thread/index.tsx`, etc.) validate existence/404 and render the layout shell; they should not fetch page trees or pass `threadId`, `query`, or `basePath` down through `layout.tsx`.

3. **Right-size query granularity (avoid N+1 fragmentation).**
   - Fetch at the **section / panel level**, not the individual item/row level.
   - Good boundaries: `OP`, `ReplyList`, `ContextPane`, `ReadingBarHeader`, `ThreadList`, `Overlays`, `MessageStream`, `NavPane`, `Feed`, `Sidebar`, `Aside`.
   - Too fine-grained (do **not** do this): querying per `<ReplyItem />`, `<MessageItem />`, `<PostCard />`, or `<ListingCard />` row. Each list component fetches its rows (and related reactions/authors via JOIN or a single `IN (...)` batch) once.

4. **Keep read/write separation unchanged.**
   - `queries.ts` = server-only `SELECT` helpers (never exposed as HTTP routes).
   - `api.ts` = `POST` mutation handlers only (`actions.ts` registers every named export).

5. **Eliminate redundant fetches via in-tick deduplication.**
   - If two sibling components call the exact same query (e.g. `getTopicListData(query)` in both header and list, or `getMembersMap()` in both feed and sidebar), dedupe identical `[query, ...params]` statements within the same batch so SQLite executes it once.

---

## Phase 1: Per-Request SQL Batching in `src/framework/database.ts`

### Current Behavior
- `sql()` calls `postStatements([statement], false)` immediately, firing **1 HTTP `POST /db/request?associative` per `sql` call**.
- `postStatements()` aborts the whole call and returns `[null, error]` if **any** statement in `results` has an error (fine for atomic transactions, wrong for independent batched reads).
- `transaction()` already uses `AsyncLocalStorage` (`txStorage`) to buffer statements into one request.

### Target Design
1. **Batch context scoped to the active request** (via `AsyncLocalStorage` or attached to `RequestContext` in `src/framework/context.ts`):
   - Maintain a `BatchContext` per active request:
     - `entries`: array of `{ statement: SqlStatement; resolvers: Array<(res: DbTuple<unknown[]>) => void> }`
     - `byKey`: `Map<string, BatchEntry>` for deduplicating identical read statements within the same microtask tick
     - `scheduled`: boolean guard so only one `queueMicrotask(flush)` is queued per tick
2. **Enqueuing in `sql()`**:
   - If inside `txStorage` (`transaction()`), keep the existing behavior untouched (buffer into `tx.statements`, never mix into the ambient read batch).
   - If inside an active request batch (outside a transaction):
     - Build `statement = buildStatement(strings, values)`.
     - Key for dedupe: `JSON.stringify(statement)` — **only dedupe pure reads** (skip dedupe when the trimmed SQL does not start with `SELECT` or `WITH`, or when inside a write/mutation request).
     - If an identical read is already queued in the current tick, push the new caller's `resolve` onto that entry's `resolvers` and return its promise.
     - Otherwise append a new entry, schedule `queueMicrotask(flush)` if not already scheduled, and return the promise.
   - Outside both `txStorage` and a request (e.g., CLI scripts, migrations, standalone unit tests): fall back to posting `[statement]` directly as today.
3. **Flushing in `flush()`**:
   - Snapshot and clear the queue synchronously at the start of `flush()` so any `sql` calls triggered after `await` cleanly form the next batch wave.
   - Send all queued statements in one `POST /db/request?associative` call.
   - **Per-entry error isolation**: inspect `results[i]` individually. If `entryError` exists on `results[i]`, resolve only entry `i`'s callers with `[null, entryError]`; all other entries in the batch still resolve with `[results[i].rows ?? [], null]`.
   - If the HTTP request itself fails (network error, timeout, non-2xx, top-level JSON error), resolve every entry in that batch with `[null, err]`.
4. **How waves work (expected behavior)**:
   - Parallel queries across sibling async components (and `Promise.all` inside one component) collapse from **N fetches → 1 fetch**.
   - Sequential dependencies (e.g. `const [thread] = await sql\`...\`` followed by `await sql\`... WHERE id = ${thread.id}\``) take **1 fetch per dependency wave** (typically 1–2 total fetches per SSR page).
   - On `/forum/:id`, `OP`, `ReplyList`, `ContextPane`, `ReadingBarHeader`, `Composer`, and `Overlays` all mount in parallel under `ForumLayout` and all use `threadId` from `getContext().params.id` synchronously — so all of their initial queries collapse into **1 single fetch**!
   - Optional future optimization: keep a per-request query result cache on `RequestContext` (not just same-tick dedupe) if wave 2 ever re-reads data wave 1 already fetched (e.g. `threadExists(id)` in the route view followed by `getThreadById(id)` in `OP`).

### Unit Tests to Add (`src/framework/plugins/plugins.unit.test.ts` or `src/framework/database.unit.test.ts`)
- Multiple concurrent `sql` calls in one request context issue **1** HTTP `fetch`.
- Identical concurrent `SELECT` calls in the same tick are deduplicated into **1** statement in the request payload and both callers receive the rows.
- Non-`SELECT` writes (e.g. `INSERT`/`UPDATE`/`DELETE`) are **never** deduplicated.
- One failing SQL statement inside a batch returns `[null, Error]` only to that caller while sibling queries succeed.
- Calls inside `transaction()` remain isolated and roll back atomically without leaking into the read batch.
- Sequential `await` calls flush in separate waves cleanly.
- Calls outside a request context still work with no batch wrapper required.

---

## Phase 2: Request-Scoped Param & Query Helpers

Keep a small convention inside each view's `query.ts` (and/or shared helpers in `src/framework/context.ts`):

- Add minimal helpers only where repeated:
  - `getParam(name: string): string` (or continue reading `getContext().params[name] ?? ''`).
  - Each view's `parse<View>Query()` already reads from `getContext().request.url` (standardize any that still take a `url` string argument so they default to `getContext().request.url`).
- Deduplicate/avoid double-fetching route existence checks:
  - Where a route view checks `if (!(await exists(id)))` before rendering `<Layout />`, that runs in wave 1 (before children mount). With a small per-request result cache (or fetching the core record once via the shared view query cached per request), wave 2 children read the already-fetched record for zero extra round-trips.

---

## Phase 3: Pilot & Reference Implementation — **Forum**

Use **Forum** first to prove out the pattern end to end before touching the other 8 views:

1. `src/app/views/Forum/query.ts`
   - Add small context helpers: `getForumThreadId()` (from `getContext().params.id`), `getForumBasePath()` (derived from route/param), and ensure `parseForumQuery()` reads `getContext().request.url`.
2. `src/app/views/Forum/index.tsx` & `src/app/views/Forum/ThreadList/index.tsx`
   - Remove duplicate `getTopicListData(query)` call from `Forum/index.tsx` (or rely on per-request dedupe; better yet, move the heading/count inside a self-contained header/list or share the memoized query call).
   - Remove `query={query}` prop from `<ThreadList />`.
3. `src/app/views/Forum/layout.tsx`
   - Stop passing `threadId`, `query`, and `basePath` to:
     - `<ReadingBarHeader />`
     - `<ContextPane />`
     - `<OP />`
     - `<ReplyList />`
     - `<Composer />`
   - Keep `ForumLayout` purely structural (only rendering `<Shell>`, `<Window>`, and slot components).
4. `src/app/views/Forum/OP/index.tsx` & `src/app/views/Forum/Reply/index.tsx`
   - Verify `OP` and `ReplyList` are completely independent async components that each read `threadId`/`query`/`basePath` from context and query only their own data (`OP/queries.ts` and `Reply/queries.ts`).
   - Confirm they fire concurrently in the **same single batch fetch** on `/forum/:id`.
5. `src/app/views/Forum/ContextPane/index.tsx`, `ReadingBar/index.tsx`, `Composer/index.tsx`
   - Read `threadId`/`query`/`basePath` from context directly instead of props.
6. `src/app/views/Forum/Thread/index.tsx`
   - Validate thread exists / 404, then render `<ForumLayout />` with no drilled data props.

---

## Phase 4: Roll Out Across Remaining Views

Follow the same checklist for each view (one view at a time, keeping diffs small and easy to verify):

| Order | View | Current Prop-Drilling / Top-Level Fetch Hotspots | Target Self-Contained Async Components |
| --- | --- | --- | --- |
| 1 | **Forum** | `Forum/index.tsx` duplicates `getTopicListData`; `Forum/layout.tsx` drills `threadId`, `query`, `basePath` | `ThreadList`, `ReadingBarHeader`, `OP`, `ReplyList`, `ContextPane`, `Composer`, `Overlays` |
| 2 | **Chat** | `Chat/index.tsx` fetches `getDefaultConvId()`; `Chat/layout.tsx` drills `convId`, `query` | `NavPane`, `StageBar`, `MessageStream`, `ContextPane`, `Composer`, `Overlays` |
| 3 | **Social** | `Social/index.tsx` fetches `byId`, `list`, `posts`, `arrivals` at top level and drills down | `Feed`, `PostDetail`, `ProfileHeader`, `SavedList`, `Aside`, `Composer` |
| 4 | **Blog** | `Blog/index.tsx` fetches `authors` and `allPosts` at top level and drills down | `Hero`, `PostFeed`, `Article`, `Aside`, `Topbar`, `Composer` |
| 5 | **Events** | `Events/index.tsx` & `Events/layout.tsx` fetch `events`, `rsvps`, `savedIds` at top level | `Sidebar`, `Topbar`, `Calendar`, `Agenda`, `MapView`, `Detail`, `Aside` |
| 6 | **Hangouts** | `Hangouts/index.tsx` & `Hangouts/layout.tsx` fetch `allRooms`, `members`, `savedIds` at top level | `RoomsPane`, `StageBar`, `Theater`, `LoungePane`, `Details`, `Overlays` |
| 7 | **Marketplace** | `Marketplace/index.tsx` fetches `allListings` and `savedIds` at top level | `Sidebar`, `Topbar`, `Catalog`, `Detail`, `Saved`, `Wanted`, `Ledger`, `Overlays` |
| 8 | **Wiki** | `Wiki/index.tsx` & `Wiki/layout.tsx` fetch `allPages` and `members` at top level | `Sidebar`, `Topbar`, `Home`, `ReadPage`, `Editor`, `Graph`, `History`, `Aside` |
| 9 | **Homepage** | `Homepage/index.tsx` fetches `spaces` and passes down | `Spaces`, `LiveDuo`, `Pulse`, `Aside` |

### Per-View Checklist
1. Ensure view `query.ts` reads URL params and route params directly from `getContext()`.
2. Move top-level `await` fetches out of `index.tsx` and `layout.tsx` into the owning section components' `queries.ts`.
3. Remove drilled data/param props (`id`, `query`, `basePath`, `members`, `savedIds`, lists/maps) from `layout.tsx` and subview signatures.
4. Confirm row/item subcomponents (e.g. `ReplyItem`, `MessageItem`, `PostCard`) remain pure presentational components receiving a single already-fetched item (no per-row SQL queries).
5. Confirm all sibling section queries land in one batch fetch via a quick request counter / log check during verification.

---

## Phase 5: Verification

- **Batching tests**: unit tests in `database` covering single-fetch batching, dedupe, write exclusion, per-entry error isolation, transaction isolation, and multi-wave behavior.
- **Fetch count check**: temporarily log `statements.length` per `POST /db/request` call during a smoke pass across all 9 routes (and detail routes like `/forum/:id`, `/chat/:id`, `/wiki/page/:id`) to verify typical pages execute in **1–2 fetches** instead of 6–15, then remove the temporary log.
- **Regression checks**:
  - `bun check` — 0 type errors.
  - `bun test` — all unit tests pass.
  - `bun x oxlint src/` — 0 errors.
  - Live HTTP smoke check on all 9 routes + detail pages + mutation actions (`204` refresh still works and never mixes with a stale read batch).
