# SSR & Database Migration Plan

This document captures the standard architecture established by **Forum** (reference implementation: `src/app/views/Forum/` + `src/app/migrations/003-forum.sql`) for migrating all remaining views off mock `data.ts` files and CSR hacks.

## Core Principles

1. **Async SSR Components Own Their Data**
   - `src/framework/jsx.ts` is async-first — `renderToString` resolves nested `async` components directly.
   - Page views (`index.tsx`, route sub-pages) only parse route params / query strings and render layout shells.
   - Child components (`ThreadList`, `OP`, `ReplyList`, `Composer`, `ContextPane`, `Overlays`, etc.) are `async` functions that query `rqlite` directly.
   - Do **not** fetch large trees at the top level and prop-drill them down.

2. **Separate Reads (`queries.ts`) from Writes (`api.ts`)**
   - `src/framework/plugins/actions.ts` registers **every** named export in `**/api.ts` as a public `POST /api?fn=<scope>/<name>` endpoint.
   - Therefore:
     - **`queries.ts`** — server-only `SELECT` helpers using `sql` from `#database`. Never exposed as an HTTP route.
     - **`api.ts`** — `POST` mutations only (`<Form action={fn}>` or `<button action={fn} data={{ ... }}>`).
   - Shared row mappers and types for a view live in `<View>/queries.ts` and `<View>/types.ts`.

3. **Real Server Mutations Over Fake CSR State**
   - Replace `<template>` cloning, fake `showShellToast('Draft created')`, and client-side vote/reaction/bookmark/poll state mutations with `<Form action={...}>` and `<button action={...} data={{ ... }}>`.
   - Keep `browser.ts` strictly for **UI-only** concerns: keyboard shortcuts, popovers/modals, scroll progress, scroll restoration, focus, markdown toolbar wrapping, and copy-to-clipboard.
   - No `CustomEvent` / `dispatchEvent` — import helpers directly from sibling `browser.ts` ES6 modules.

4. **Database Migrations & Seeding**
   - Add one numbered `STRICT` SQLite migration per view in `src/app/migrations/`:
     - `003-forum.sql` (done)
     - `004-chat.sql`
     - `005-social.sql`
     - `006-blog.sql`
     - `007-events.sql`
     - `008-hangouts.sql`
     - `009-marketplace.sql`
     - `010-wiki.sql`
     - `011-homepage.sql`
   - Run `sh scripts/migrate.sh` to apply against `rqlite`.

## Per-View Checklist

For each view:

1. **Create migration** `src/app/migrations/NNN-<view>.sql`
   - Use `STRICT` tables, foreign keys (`ON DELETE CASCADE` where appropriate), and indexes for common filter/sort columns.
   - Seed the existing mock data so the view looks identical on first load.
2. **Add shared view helpers** `<View>/queries.ts`
   - Row interfaces + `map*` functions returning existing view types.
   - Small shared lookups (`exists(id)`, `getMeta(id)`, `getMembersMap()`, etc.).
3. **Colocate component `queries.ts` & `api.ts`**
   - Each major component fetches only what it renders in its own `queries.ts`.
   - Each mutation lives in the owning component's `api.ts` and updates `rqlite` directly.
4. **Convert components to `async` SSR**
   - Top-level view passes only `id` / `query` / `basePath`.
   - Each child awaits its own `queries.ts` function.
   - Wire mutation controls to `<Form action={...}>` or `<button action={...} data={{ ... }}>`.
5. **Delete mock files & CSR hacks**
   - Remove `data.ts`, `threads.ts`, `posts.ts`, `rooms.ts`, `pages.ts`, etc.
   - Remove dead DOM-cloning/fake-state functions from `browser.ts`.
6. **Verify**
   - `grep -rn "/data\.ts" src/app/views/<View>` → 0 matches.
   - `bun test` passes.
   - Hit the live routes with `curl` (HTTP 200, real DB content rendered in SSR HTML).

## Remaining Views Queue

| Order | View | Migration | Notes |
| --- | --- | --- | --- |
| 1 | **Forum** | `003-forum.sql` | **Done (reference implementation)** |
| 2 | **Chat** | `004-chat.sql` | Conversations, messages, reactions, polls, pinned/saved, threads |
| 3 | **Social** | `005-social.sql` | Posts, replies, polls, likes/reposts/bookmarks, members/follows |
| 4 | **Blog** | `006-blog.sql` | Posts, blocks (JSON), comments, series, authors, likes/saved |
| 5 | **Events** | `007-events.sql` | Events, RSVPs, Q&A, members |
| 6 | **Hangouts** | `008-hangouts.sql` | Rooms, chat messages, queue items, polls, moments |
| 7 | **Marketplace** | `009-marketplace.sql` | Listings, sellers, Q&A, bag/saved |
| 8 | **Wiki** | `010-wiki.sql` | Pages, revisions, tasks, pinned/verified state |
| 9 | **Homepage** | `011-homepage.sql` | Aggregate pulse/catchup/saved queries across views (no duplicate seed table needed once others are migrated) |
