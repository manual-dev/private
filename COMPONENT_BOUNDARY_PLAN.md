# Component Boundary & Modularity Plan

## Goal

Turn the app from large view-centric folders with arbitrary subcomponents into **small, portable, self-contained units** where every unit owns its markup, styles, browser handlers, and SQL queries/actions together:

```text
<Unit>/
├── index.tsx      # Async SSR component (or route entry)
├── api.ts         # Exact SQL reads & server actions for THIS unit (optional)
├── browser.ts     # Event handlers & onload lifecycle for THIS unit (optional)
├── style.css      # Scoped CSS used ONLY by this unit (optional)
└── data.test.ts   # Pure unit tests if the unit owns logic (optional)
```

If you drag a folder somewhere else (or delete it), **it should break almost nothing else**. No reaching upwards for shared `api.ts`/`types.ts`/`style.css`/`utils.ts`, and no reaching sideways into a sibling's internals.

This plan is the follow-up to `ASYNC_DATA_FETCHING_PLAN.md` and `SSR_MIGRATION_PLAN.md`. Async SSR + microtask SQL batching in `src/framework/database.ts` is already our biggest superpower—this refactor lets us **own that architecture fully**.

---

## Non-Goals (For This Pass)

- **Do not** design or implement the cross-app glue layer yet. This pass focuses strictly on clean, isolated component boundaries inside each view so later composition is natural.
- **Do not** break Bun 1.5 plugin behavior (`src/framework/plugins/css.ts`, `AGENTS.md`).
- **Do not** introduce generic `shared/` dumping grounds, barrel `index.ts` re-exports, or `utils.ts` grab bags.

---

## Current Baseline (Measured)

Across `src/app/views/` (excluding tests and `_dev_examples/`), the codebase is **~66,400 lines**.

### Coupling Symptoms

| Pattern | Count | What it means |
| --- | ---: | --- |
| Upward imports (`../api.ts`, `../href.ts`, `../types.ts`, `../utils.ts`, `../meta.ts`, `../shared.tsx`, `../style.css`, `../constants.ts`) | **275** | Children are not portable; they depend on parent grab bags (`../api.ts`: 79, `../href.ts`: 73, `../types.ts`: 42, `../meta.ts`: 22, `../utils.ts`: 21, `../shared.tsx`: 19, `../style.css`: 14, `../constants.ts`: 5). |
| Sideways imports (`../Sibling/...`, excluding `Window`, `Shell`, `Player`, `Rail`, `NotFound`, `ThemePicker`) | **60** | Siblings reach into each other's modals, styles, and APIs (`../Overlays/browser.ts`: 11, `../Catalog/style.css`: 4, `../Post/index.tsx`: 3, `../Post/browser.ts`: 3, `../Composer/browser.ts`: 3, `../Catalog/index.tsx`: 3, `../Article/api.ts`: 3). |
| Cross-view feature coupling (`../../OtherView/...`) | **5** | `Homepage/LiveDuo` imports `Events/api.ts`; `Social/Post` imports `ThemePicker/api.ts`; 3 views import `NotFound`. |

### Largest Files (Why Splitting Matters)

| Category | Current Biggest Offenders (lines) |
| --- | --- |
| `index.tsx` (17,681 total) | `Social/Post` (601), `Events/Overlays` (559), `Marketplace/Overlays` (546), `Hangouts/LoungePane` (505), `Marketplace/Detail` (490), `Wiki/Aside` (449), `Hangouts/Theater` (422), `Forum/Reply` (422), `Hangouts/Overlays` (417), `Chat/Message` (408), `Blog/Article` (402), `Chat/ContextPane` (382), `Forum/OP` (365), `Events/Sidebar` (340), `Chat/NavPane` (331), `Social/Overlays` (325), `Marketplace/Sidebar` (320) |
| `api.ts` (5,640 total) | `_dev_examples/Rqlite/api.ts` (711, 12 exports), `Hangouts/api.ts` (621, 22 exports), `Homepage/api.ts` (599, 10 exports), `Wiki/api.ts` (482, 16 exports), `Events/api.ts` (470, 13 exports), `Marketplace/api.ts` (457, 13 exports), `Forum/api.ts` (344), `Chat/api.ts` (319), `Blog/Composer/api.ts` (236), `Social/api.ts` (222) |
| `browser.ts` (4,935 total) | `Player/browser.ts` (639), `Window/browser.ts` (275), `Forum/Overlays/browser.ts` (259), `Hangouts/Theater/browser.ts` (228), `Social/Overlays/browser.ts` (213), `Events/Overlays/browser.ts` (196), `Blog/Composer/browser.ts` (189), `Hangouts/Overlays/browser.ts` (174), `Wiki/Editor/browser.ts` (167), `Forum/Composer/browser.ts` (165), `Social/Post/browser.ts` (154) |
| `style.css` (27,443 total) | `Forum/style.css` (1,174 — duplicates `ThreadList`/`OP`/`Reply`/`ReadingBar` rules), `Social/Post/style.css` (919), `Social/style.css` (912), `Hangouts/LoungePane/style.css` (830), `Hangouts/Theater/style.css` (730), `Chat/Message/style.css` (685), `Forum/ThreadList/style.css` (663), `Marketplace/style.css` (657), `Forum/OP/style.css` (620), `Forum/Reply/style.css` (600) |

---

## Core Design Rules

### 1. Soft File Size Budgets

These are **design alarms**, not arbitrary line-count golf. When a file crosses the soft limit, it usually holds more than one concept:

| File | Target | Split Trigger |
| --- | ---: | ---: |
| `index.tsx` | 60–180 lines | > 220 lines |
| `api.ts` | 40–160 lines | > 200 lines |
| `browser.ts` | 20–120 lines | > 150 lines |
| `style.css` | 40–220 lines | > 280 lines |

### 2. Boundary & Import Rules

- **Allowed imports inside any unit:**
  - Framework aliases: `#ui`, `#database`, `#context`, `#jsx`
  - App chrome/primitives: `Shell`, `Window`, `Rail`, `Player`, `ThemePicker`, `NotFound` (and later standalone domain units like `Poll`, `Reactions`, `Avatar`)
  - **Direct children** (`./Child/index.tsx`, `./Child/browser.ts`, etc.)
  - Colocated files (`./api.ts`, `./browser.ts`, `./style.css`, `./types.ts`)
- **Forbidden (target = 0):**
  - Importing `../api.ts`, `../style.css`, `../utils.ts`, `../meta.ts`, `../shared.tsx`, `../constants.ts`, or `../types.ts` from a child unit.
  - Importing a sibling's `api.ts`, `style.css`, or `browser.ts` directly (compose via JSX/slots or promote the shared trigger/primitive instead).
  - Putting multiple unrelated dialogs into one `Overlays/` god folder.
  - Putting a parent view's child styles inside the parent's `style.css`.

### 3. Duplicate Small SQL > Couple Components

Because `src/framework/database.ts` already batches concurrent `sql` calls in the same render tick into one HTTP request and deduplicates identical `SELECT` statements:

- **It is completely fine** if `PostCard/api.ts`, `Article/api.ts`, and `Sidebar/api.ts` each run their own small `SELECT` for members/authors or post metadata.
- Each unit defines **only the TypeScript shape it actually renders** (no giant monolithic `ForumThread` or `HangoutRoom` interface imported by 12 files).
- Stop creating view-level `api.ts` / `types.ts` / `utils.ts` files that every child must reach up into. Only keep a query in a parent folder when the **parent itself** renders it.
- Keep route/URL parsing tiny and colocated (either inline in `index.tsx` via `new URL(getContext().request.url)` or a tiny `href.ts` inside the unit that builds links). Avoid importing `../href.ts` across 10 children—if a URL builder is genuinely cross-route, keep it minimal and explicit.

### 4. Own Async SSR (Don't Drill Data, Compose Units)

- Route files (`index.tsx`, `DetailPage/index.tsx`, etc.) do three things only:
  1. Check route params / return `404` if the primary entity does not exist.
  2. Read request-level state if needed (cookie/URL).
  3. Render `<Layout>` composing **independent async child units**.
- Each child unit receives **minimal identifiers** (like `postId`, `threadId`, `roomId`)—or reads `getContext()` directly for route params/query—and fetches its exact slice in `api.ts`.
- Sibling async components resolve in parallel via `Promise.all` in `src/framework/jsx.ts`, automatically collapsing into 1–2 batched SQL waves.
- Mutations stay colocated inside the unit that owns the button/form: `<Form action={...}>` and `<button action={...}>` import directly from `./api.ts`.

### 5. Replace `Overlays/` God Folders with Self-Contained Dialog Units

Every view currently dumps 3–6 unrelated modals/popovers/toasts into one giant `Overlays/` folder, which is the **#1 cause of sideways imports** (`../Overlays/browser.ts`).

Instead, each dialog becomes its own unit next to the view or feature that uses it:

- `CreateEventDialog/` (`index.tsx`, `api.ts`, `browser.ts`, `style.css`)
- `QrPassDialog/`
- `NewListingDialog/`
- `CompareListingsDialog/`
- `NewRoomDialog/`
- `CreatePollDialog/`
- `StreamUrlDialog/`
- `NewPageDialog/`
- `CommitRevisionDialog/`
- `CommandPalette/`

When a button needs to open a dialog, either:
- Render the dialog trigger **inside** the dialog unit (`<NewEventTrigger />` exported alongside `<NewEventDialog />`), **or**
- Use standard HTML/DOM attributes (e.g. native `<dialog>` / `popovertarget`) or a tiny custom event / URL state (e.g. `?modal=new-event`) so siblings never import `../OtherModal/browser.ts`.

### 6. Honest Naming

Name folders after **what the unit is**, not generic layout slots or vague buckets:

- Avoid: `Overlays`, `Details`, `shared.tsx`, `meta.ts`, `utils.ts`, `constants.ts`
- Prefer: `RoomControls`, `TrackQueue`, `PinnedBanner`, `MoodPicker`, `FilterBar`, `RevisionDiff`, `BacklinksPanel`, `MarkdownToolbar`, `SellerCard`, `OfferForm`, `CompareSheet`, `ReplyNode`, `CodeBlock`, `LinkPreview`, `ImageGrid`, `PollCard`, `ReactionBar`

---

## Framework Prerequisites (Do First — Tiny, High Leverage)

Before splitting nested folders, fix two real constraints discovered in `src/framework/plugins/`:

### 1. Fix Action Scope Collisions in `src/framework/plugins/actions.ts`

Currently `scopeFor(viewDir, route)` returns `path.basename(viewDir)` when a folder has no `route`:

```ts
function scopeFor(viewDir: string, route?: string): string {
  if (!route) {
    return path.basename(viewDir) // <-- COLLIDES if two views both have Poll/api.ts or Header/api.ts!
  }
  ...
}
```

**Change:** Derive the scope from the normalized path relative to `viewsDir` (using `relativeViewDir(defaultViewsDir, dir)`), e.g.:
- `Forum/OP/Poll/api.ts` → `Forum/OP/Poll/<fn>`
- `Chat/Poll/api.ts` → `Chat/Poll/<fn>`
- `Events/CreateEventDialog/api.ts` → `Events/CreateEventDialog/<fn>`

This prevents action ID collisions across views and unlocks clean, obvious folder names everywhere.

### 2. Asset Discovery Boundary (`src/framework/plugins/views.ts`)

`collectViewAssetFiles()` currently stops traversing imports outside `src/app/views/` (`relativeViewDir(root, dir)`). Keep all refactored units inside `src/app/views/` during this pass so CSS modules, `browser.ts`, and `api.ts` auto-discovery keep working unchanged. If a later pass introduces a directory outside `src/app/views/`, update `views.ts`, `actions.ts`, and `css.ts` together at that point.

---

## Per-View Decomposition Map

Ordered from highest-impact / most-tangled to cleanest.

### Phase 1: Framework + Naming Convention + Pilot (`Forum`)

`Forum` has the biggest CSS bloat (`Forum/style.css`: 1,174 lines) and clear section boundaries.

| Current File | Split Into / Action |
| --- | --- |
| `Forum/style.css` (1,174 lines) | Audit and move leftover `.queue`/`.qRow` rules into `ThreadList/`, `.paneBar` into `ReadingBar/`, `.node`/`.spine*` into `Reply/`, keeping only page shell layout (~60–100 lines) in `Forum/style.css`. |
| `Forum/api.ts` (344 lines) | Inline exact queries into `OP/api.ts`, `Reply/api.ts`, `ThreadList/api.ts`, `ContextPane/api.ts`, `Composer/api.ts`, and `ReadingBar/api.ts`. Remove upward `../api.ts` imports. |
| `Forum/OP/` (`index.tsx` 365, `style.css` 620) | Split into `OP/Header/`, `OP/Body/`, `OP/Poll/` (unit-local for now, ready to promote), `OP/ReactionBar/`, `OP/ActionBar/`. |
| `Forum/Reply/` (`index.tsx` 422, `style.css` 600) | Split into `Reply/ReplySortBar/`, `Reply/ReplyNode/`, `Reply/ReplyActions/`, `Reply/ReplyEditor/` (inline edit/reply box). |
| `Forum/Overlays/` (`browser.ts` 259, `style.css` 347) | Split into `NewThreadDialog/`, `CommandPalette/`, `ReactionPickerPopover/`, `ReportDialog/`, `ShortcutsDialog/`. Move triggers or use custom event / `popovertarget` so `OP`/`Reply`/`ReadingBar` stop importing `../Overlays/browser.ts`. |
| `Forum/ThreadList/` (`style.css` 663) | Split `ThreadRow/` out of `ThreadList/` and colocate row CSS with `ThreadRow/style.css`. |
| `Forum/Composer/` (`browser.ts` 165, `style.css` 349) | Split `Toolbar/` (`browser.ts` formatting helpers) and `Preview/` out of `Composer/`. |

---

### Phase 2: `Social`

`Social/Post/index.tsx` (601 lines) and `Social/Post/style.css` (919 lines) are the single largest component files in the entire codebase.

| Current File | Split Into / Action |
| --- | --- |
| `Social/Post/` (`index.tsx` 601, `style.css` 919, `browser.ts` 154) | Split every content attachment already written as a helper inside `Post/index.tsx` into its own colocated unit: `Post/MediaGrid/`, `Post/SwatchCard/`, `Post/CodeSnippet/`, `Post/PollCard/`, `Post/QuoteCard/`, `Post/LinkCard/`, `Post/ActionBar/`, `Post/ReplyDrawer/`. `Post/index.tsx` becomes a ~90-line composer of those units. |
| `Social/Overlays/` (`index.tsx` 325, `browser.ts` 213, `style.css` 560) | Split into `ComposeNoteDialog/`, `LightboxDialog/`, `ProfileEditDialog/`, `ShareDialog/`. |
| `Social/style.css` (912 lines) | Distribute feed/card/topbar/aside rules back into owning component `style.css` files; keep only shell grid in `Social/style.css`. |
| `Social/api.ts` (222 lines) | Move queries directly into `Feed/api.ts`, `Post/api.ts`, `ProfilePage/api.ts`, `SavedPage/api.ts`, and `Aside/api.ts`. Replace `../../ThemePicker/api.ts` reach-across with a simple form link or self-contained theme action reference. |

---

### Phase 3: `Hangouts`

`Hangouts/api.ts` (621 lines, **22 exported functions**) is the biggest `api.ts` god file in the app.

| Current File | Split Into / Action |
| --- | --- |
| `Hangouts/api.ts` (621 lines) | Eliminate view-level god API. Move every read/write to its owning unit: |
| | • `RoomCard/` / `RoomsPane/api.ts`: `listHangoutRooms`, `toggleSavedHangoutRoom` |
| | • `Theater/PlayerStage/api.ts`: `updateHangoutStream`, `toggleHangoutIntermission`, `dismissHangoutPin` |
| | • `Theater/TrackQueue/api.ts`: `addHangoutQueueItem`, `voteHangoutQueue`, `playHangoutQueueItem` |
| | • `Theater/Moments/api.ts`: `addHangoutMoment`, `deleteHangoutMoment` |
| | • `LoungePane/ChatFeed/api.ts`: `postHangoutMessage`, `reactHangoutMessage`, `clearHangoutChat` |
| | • `LoungePane/Moderation/api.ts`: `toggleHangoutEmojiOnly`, `setHangoutSlowMode` |
| | • `LoungePane/PollWidget/api.ts`: `voteHangoutPoll`, `createHangoutPoll` |
| | • `Details/MoodPicker/api.ts`: `updateHangoutMood` |
| | • `CreateRoomDialog/api.ts`: `createHangoutRoom` |
| `Hangouts/LoungePane/` (`index.tsx` 505, `style.css` 830) | Split into `ChatFeed/`, `MessageComposer/`, `ModerationControls/`, `ActivePoll/`, `ParticipantList/`. |
| `Hangouts/Theater/` (`index.tsx` 422, `browser.ts` 228, `style.css` 730) | Split into `StreamEmbed/`, `PlaybackControls/`, `ReactionBurst/`, `TrackQueue/`, `MomentsStrip/`. |
| `Hangouts/Overlays/` (`index.tsx` 417, `browser.ts` 174, `style.css` 499) | Split into `CreateRoomDialog/`, `CreatePollDialog/`, `StreamUrlDialog/`, `AddQueueDialog/`. |
| `Hangouts/Details/` (`index.tsx` 314) | Split into `RoomSummary/`, `MoodPicker/`, `HostControls/`. |
| `Hangouts/style.css` (495 lines) | Move component rules into their owning folders. |

---

### Phase 4: `Chat`

| Current File | Split Into / Action |
| --- | --- |
| `Chat/api.ts` (319 lines) | Split into `NavPane/api.ts`, `Message/api.ts`, `ContextPane/api.ts`, `StageBar/api.ts`, and `Composer/api.ts`. Keep only `resolveChatConvId` / `chatConvExists` minimal in `Chat/api.ts` (or in `Conversation/`). |
| `Chat/Message/` (`index.tsx` 408, `style.css` 685) | Split into `Message/Bubble/`, `Message/Attachment/`, `Message/PollCard/`, `Message/ReactionRow/`, `Message/ThreadBadge/`, `Message/ActionMenu/`. |
| `Chat/ContextPane/` (`index.tsx` 382, `style.css` 490) | Split by real URL tab into independent async sub-units: `ContextPane/ThreadView/`, `ContextPane/FilesList/`, `ContextPane/PeopleList/`, `ContextPane/DecisionsList/`, `ContextPane/PinnedList/`. |
| `Chat/NavPane/` (`index.tsx` 331, `style.css` 463) | Split into `NavPane/ChannelList/`, `NavPane/DirectMessages/`, `NavPane/QuickViews/`, `NavPane/SearchBox/`. |
| `Chat/Overlays/` (`browser.ts` 136) | Split into `CreateChannelDialog/`, `CreatePollDialog/`, `NewDmDialog/`, `SearchDialog/`. |

---

### Phase 5: `Events`

| Current File | Split Into / Action |
| --- | --- |
| `Events/Overlays/` (`index.tsx` 559, `browser.ts` 196, `style.css` 492) | Split into `HostEventDialog/`, `QrPassDialog/`, `LiveRoomDialog/`, `ConflictDialog/`. |
| `Events/api.ts` (470 lines) | Split into `EventList/api.ts`, `Detail/api.ts` (RSVP/save/Q&A), `Sidebar/api.ts` (cookie prefs + ICS data), `HostEventDialog/api.ts` (`createEvent`). |
| `Events/utils.ts` (545 lines) | Split date/timezone math (`calendarMath.ts` next to `Calendar/`), overlap layout (`overlapLayout.ts` next to `WeekPage/`), ICS builder (`ics.ts` next to `Sidebar/`), filtering (`filter.ts` next to `EventList/`). Delete `Events/utils.ts`. |
| `Events/Sidebar/` (`index.tsx` 340) | Split into `Sidebar/Filters/`, `Sidebar/DisplayPrefs/`, `Sidebar/PrivacyPrefs/`, `Sidebar/ExportIcs/`. |
| `Events/Detail/` | Split into `Detail/Hero/`, `Detail/RsvpPanel/`, `Detail/QaPanel/`, `Detail/Attendees/`. |

---

### Phase 6: `Marketplace`

| Current File | Split Into / Action |
| --- | --- |
| `Marketplace/Overlays/` (`index.tsx` 546, `style.css` 381) | Split into `SellListingDialog/`, `CompareDialog/`, `OfferDialog/`, `BagDrawer/`. |
| `Marketplace/Detail/` (`index.tsx` 490) | Split into `Detail/Gallery/`, `Detail/PriceCard/`, `Detail/SellerCard/`, `Detail/Questions/`, `Detail/RelatedGrid/`. |
| `Marketplace/api.ts` (457 lines) | Split into `Catalog/api.ts`, `Detail/api.ts`, `CompareDialog/api.ts` (cookie compare), `BagDrawer/api.ts`, `OfferDialog/api.ts`, `SellListingDialog/api.ts`. |
| `Marketplace/Sidebar/` (`index.tsx` 320, `style.css` 328) | Split into `Sidebar/CategoryNav/`, `Sidebar/PriceFilters/`, `Sidebar/CompareTray/`. |
| `Marketplace/style.css` (657 lines) | Move card/grid/detail/sidebar rules to owning components. |

---

### Phase 7: `Wiki`

| Current File | Split Into / Action |
| --- | --- |
| `Wiki/api.ts` (482 lines) | Split into `Sidebar/api.ts` (tree list), `Document/api.ts` (read/verify/pin/task/font cookie), `Editor/api.ts` (save revision), `History/api.ts` (restore revision), `Aside/api.ts` (meta/duplicate/delete/link mention), `NewPageDialog/api.ts` (create page). |
| `Wiki/Aside/` (`index.tsx` 449, `style.css` 354) | Split into `Aside/OutlinePanel/`, `Aside/MetaForm/`, `Aside/PageActions/`, `Aside/BacklinksPanel/`, `Aside/OutgoingLinksPanel/`, `Aside/MentionsPanel/`. |
| `Wiki/Editor/` (`browser.ts` 167, `style.css` 369) | Split into `Editor/Toolbar/`, `Editor/PaneSwitch/`, `Editor/LivePreview/`, `Editor/CommitDialog/`. |
| `Wiki/markdownUtils.ts` (496 lines) | Split markdown parser/renderer into `Document/markdown/` (`parse.ts`, `links.ts`, `tasks.ts`, `render.tsx`) and graph/diff math into `Graph/layout.ts` and `History/diff.ts`. |
| `Wiki/Overlays/` | Split into `NewPageDialog/`, `CommitRevisionDialog/`, `CommandPalette/`. |

---

### Phase 8: `Homepage`, `Blog`, and Shell Primitives

| View / File | Split Into / Action |
| --- | --- |
| `Homepage/api.ts` (599 lines) | Split directly into `LiveDuo/api.ts`, `Pulse/api.ts`, `Aside/Catchup/api.ts`, `SpaceTiles/api.ts`. Break `Homepage/LiveDuo` → `../../Events/api.ts` cross-view import by putting the small RSVP toggle SQL right inside `LiveDuo/api.ts`. |
| `Blog/Article/` (`index.tsx` 402) | Split `renderBlock()` into clean sub-units (`Block/`, `CommentList/`, `ArticleHeader/`, `ArticleActions/`). |
| `Blog/Composer/` (`api.ts` 236, `browser.ts` 189) | Split into `CoverPicker/`, `BlockEditor/`, `PublishForm/`. |
| `Blog/style.css` (518 lines) | Move post card, hero, aside, and article rules into owning components. |
| `Player/browser.ts` (639 lines) | Split into `Player/audioRuntime.ts` (WeakMap audio engine), `Player/Controls/browser.ts`, `Player/Volume/browser.ts`, `Player/TrackPopover/browser.ts`. |
| `Window/browser.ts` (275 lines) | Split drawer/sheet touch-drag gesture into `Window/sheetDrag.ts`. |

---

### Phase 9: `_dev_examples`

| View / File | Split Into / Action |
| --- | --- |
| `_dev_examples/Rqlite/api.ts` (711 lines) | Split into owning sub-units: `LiveTable/api.ts` (`addRow`, `deleteRow`, `runBatchInsert`, `resetSeedRows`), `SafetyLab/api.ts` (`runRollbackDemo`, `runConstraintError`), `SqlExplorer/api.ts` (`runPresetQuery`, `runCustomQuery`, `loadInitialQuery`), and `Telemetry/api.ts` (`fetchRqliteStatus`). |
| `_dev_examples/Images/Previews/` (`index.tsx` 214) | Split preview cards and interactive controls into smaller colocated units if adding more cases. |
| `_dev_examples/Uploads/api.ts` | Move upload card mutations directly into `UploadCard/api.ts`. |

---

## Later Direction (Out of Scope Here)

Once component boundaries are clean and self-contained, cross-cutting pieces (like polls, reactions, or similar shared concepts) won't be stuck inside a single app's folder and can be designed and composed cleanly on their own terms in a follow-up pass. This plan intentionally leaves the exact shape of that future glue layer open.

---

## Execution Strategy & Verification Checklist

For **each view phase** (do one view per PR / pass, never big-bang the whole repo):

1. **Move files first, keep behavior identical.** Avoid mixing visual redesigns or feature changes with boundary refactors.
2. **Cut upward & sideways imports to zero** inside that view (verify with `grep`).
3. **Inline exact SQL** into each unit's `api.ts` and drop unused fields from returned objects.
4. **Move CSS rules** into the owning unit's `style.css` and shrink the parent `style.css` to shell layout only.
5. **Delete obsolete grab bags** (`utils.ts`, `shared.tsx`, `meta.ts`, `Overlays/` god folder, parent `api.ts`) as soon as their last consumer migrates.
6. **Verify before moving to the next view:**
   - `"$HOME/.bun/bin/bun" check` — 0 type errors
   - `"$HOME/.bun/bin/bun" test` — all tests pass (add/move `data.test.ts` beside the unit owning the logic)
   - Smoke-check all routes & subviews for that view return HTTP `200` and interactive forms/buttons still persist to SQL.
   - Confirm coupling metrics drop monotonically after every phase.

### Definition of Done (Full Plan)

- [ ] `src/framework/plugins/actions.ts` uses relative-path scoping (zero basename collisions).
- [ ] Upward imports (`../api.ts`, `../types.ts`, `../utils.ts`, `../meta.ts`, `../shared.tsx`, `../style.css`, `../constants.ts`) drop from **275 → ~0**.
- [ ] Sideways sibling imports (`../Sibling/...`) drop from **60 → ~0**.
- [ ] Cross-view feature imports (`../../OtherView/...`) drop from **5 → 0** (excluding `Shell`/`Window`/`Rail`/`Player`/`NotFound`).
- [ ] Zero `Overlays/` god folders remain; every dialog is its own folder.
- [ ] Every unit `index.tsx` / `api.ts` / `browser.ts` / `style.css` stays within soft budgets (or has a documented reason).
- [ ] Typecheck, unit tests, and live route checks pass cleanly after every phase.
