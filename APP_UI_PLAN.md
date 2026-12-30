# Sense — Framework UI Library Plan

**Sense** (`#sense`, located at `src/framework/sense/`) is the framework-level, standards-compliant UI primitive library and theme system. It sits beside the runtime primitives in `#ui` (`src/framework/ui/`), puts every reusable UI primitive, theme, elevation layer, and token behind a single `#sense` import, enforces standards and import discipline automatically, ships a dev-only interactive workbench (**Sense Bench**) excluded from production builds, and removes duplicated UI primitive styles from application code.

> **Name:** Sense (`#sense`)
> **Location:** `src/framework/sense/` (app-agnostic framework layer)
> **Themes:** `src/framework/sense/themes/` (59 theme CSS files + registry/helpers)
> **Workbench & tests:** Dev-only — excluded at build/discovery time from production
> **Runtime target:** Bun 1.5 only (per `AGENTS.md`). Zero new npm dependencies.

---

## 1. Boundary & Architecture Principles

### Three-Layer Separation

| Layer                    | Alias     | Location               | Owns                                                                                                                                                                                                                                                                                                                       |
| ------------------------ | --------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework runtime**    | `#ui`     | `src/framework/ui/`    | SSR/runtime plumbing: `Document`, `Head`, `Form`, `Icon`, `Image`, `Avatar`.                                                                                                                                                                                                                                               |
| **Framework UI library** | `#sense`  | `src/framework/sense/` | **Pure UI primitives only:** themes, tokens, CSS `@layer` cascade, elevation layers, typography, layout, inputs, buttons, avatars, cards, data display, feedback, disclosures, overlays, navigation primitives, and dev-only `bench/` + `story.tsx` + tests. **Zero app coupling** (no routes, DB, auth, users, or shell). |
| **Application code**     | _(local)_ | `src/app/views/`       | App shell & domain chrome (`Shell`, `Window`, `Rail`, `UserCard`, `Player`), data loading, server actions, feature layout, and domain-specific widgets (`Events/Map`, `Wiki/Graph`, `Hangouts/Theater`, `Social/Post/SwatchCard`). **Consumes `#sense`; never re-implements UI primitives.**                               |

### Component Isolation Rule (Modular Over Clever)

Every component in `src/framework/sense/<Name>/` is **strictly isolated and self-contained**:

- Contains its own `index.tsx`, `style.css` (when styled), optional `browser.ts` (when interactive), and `story.tsx` (dev-only).
- Styles reference **tokens only** (`var(--*)`). A component **never** imports another component's `style.css` and **never** writes selectors targeting another component's internals.
- **No mega-components.** Prefer two small, crystal-clear, isolated components with modest intentional similarity over one sprawling component with a dozen branching flags:
  - `Dialog` vs `AlertDialog` (separate modules)
  - `Drawer` vs `Sheet` (separate modules)
  - `Tabs` vs `NavTabs` (separate modules — different ARIA semantics)
  - `Input` vs `SearchPill` vs `Textarea` vs `PasswordInput` (separate modules)
  - `Badge` vs `Tag` vs `StatusDot` (separate modules)
  - `Checkbox` vs `Switch` vs `Radio` (separate modules)
- Tiny, pure, stateless DOM/a11y helpers (e.g., focus restoration, unique ID formatting, contrast math) live only in `src/framework/sense/_internal/` — never coupled to CSS or specific widgets.
- Changing, deleting, or rewriting one Sense component must never silently break another.

---

## 2. Current Audit (Why Application CSS Is Fragmented)

Audit of `src/app/views/` and `src/app/public/themes/`:

| Metric                         |                                                                                                                Current Value | Impact                                                                                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------: | ---------------------------------------------------------------------------------------------------------------------- |
| View CSS files                 |                                                                                                                      **157** | Every view builds its own micro UI library.                                                                            |
| Total view CSS                 |                                                                                                    **36,601 lines (635 KB)** | Massive duplication and inconsistent visual craft.                                                                     |
| Theme CSS files                |                                                                                            **59** (`src/app/public/themes/`) | **100% parity** (exact same 37 tokens across all 59 files), but detached from any UI system.                           |
| `.iconBtn` definitions         |                                                                                                                       **53** | Sizes, radii, hover tints, focus rings, and labels drift per view.                                                     |
| `.ghostBtn` definitions        |                                                                                                                       **40** | Borders bounce between `--line`, `--line-hair`, and ad-hoc `color-mix`.                                                |
| `.primaryBtn` definitions      |                                                                                                                       **37** | Direct split: solid (`--btn-bg`/`--btn-fg` in Admin) vs tinted (`--accent-soft`/`--accent-ring` in Marketplace/Forum). |
| `.avatar` overrides            |                                                                                                                       **28** | Repeated border/radius/object-fit styling around `#ui` `Avatar`.                                                       |
| `.empty` states                |                                                                                                                       **17** | Unrelated padding, typography, and alignment.                                                                          |
| `.card` definitions            |                                                                                                                       **15** | Overused around lists/feeds instead of reserved for true elevated cards.                                               |
| Modal boilerplate              |                                                 **14 `.modalHead`, 12 `.modalScrim`/`.modalBody`/`.modalFoot`, 11 `.modal`** | Mix of native `<dialog>` and custom `div[hidden]` backdrops with inconsistent focus traps and Escape behavior.         |
| Duplicated subview directories | `Topbar` (**7**), `Aside` (**6**), `CommandPalette` (**5**), `Composer` (**4**), `Sidebar` (**3**), `LightboxDialog` (**3**) | Identical UI patterns copy-pasted and slowly diverging.                                                                |
| CSS files with raw hex colors  |                                                                                                                       **51** | Breaks dark/light theme coherence and contrast guarantees.                                                             |
| `display: flex` leaks          |                                                  **34** (`Auth/Account` 17, `Profile` 12, `UserCard` 3, `Forum/ThreadRow` 2) | Violates pure CSS Grid convention.                                                                                     |
| Rogue variable aliases         |                         `--warn-color` (17×), `--ok-color` (12×), `--tone-good` (12×), `--live-color` (4×), `--solved` (14×) | Parallel aliases for `--warn` and `--done`/`--live`.                                                                   |
| Hardcoded `z-index` values     |                                                                                  Scattered (`20`, `58`, `62`, `86`, `95`, …) | No shared layer or stacking contract.                                                                                  |

---

## 3. Standards Compliance Contract

Every Sense primitive, layer, token, and theme conforms to web standards:

### 3.1 Semantic HTML & Progressive Enhancement

- Native elements first: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, `<section>`, `<article>`, `<button>`, `<a href>`, `<dialog>`, `<details>`/`<summary>`, `<fieldset>`/`<legend>`, `<label>`, `<input>`, `<select>`, `<textarea>`, `<progress>`, `<meter>`, `<time dateTime>`, `<output>`, `<dl>`/`<dt>`/`<dd>`, `<ol>`/`<ul>`, `<table>` (`<caption>`, `<th scope>`).
- Never emulate buttons or links with clickable `<div>`/`<span>`.
- Core flows work with SSR before JS runs: forms submit via standard HTTP POST (`#ui` `<Form>`), navigation uses real `<a href>`, disclosures work natively via `<details>`.
- Never use `window.alert`, `window.confirm`, or `window.open`.

### 3.2 WAI-ARIA 1.2 & Authoring Practices Guide (APG)

Every interactive component implements its exact APG roles, states, properties, and keyboard map:

- **Buttons (`Button`, `IconButton`, `CopyButton`, `ToggleButton`):** explicit `type`, `ariaLabel` required on icon-only buttons, `aria-pressed` on toggles, `aria-busy` / `aria-disabled`, Enter/Space activation.
- **Form controls (`Input`, `PasswordInput`, `NumberInput`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `RangeSlider`, `Field`, `Fieldset`):** paired `<label htmlFor>` / `<legend>`, `aria-describedby` linking hint & error IDs, `aria-invalid="true"` on error, `required` synced, `role="switch"` + `aria-checked` on `Switch` (no redundant `"On"`/`"Off"` text), `<output>` + `aria-valuetext` on `RangeSlider` (Arrow/Home/End/PageUp/PageDown).
- **Navigation vs tabs:** `Tabs` uses full APG `tablist`/`tab`/`tabpanel`, `aria-selected`, `aria-controls`, roving `tabindex`, Arrow/Home/End. `NavTabs` uses `<nav aria-label>` + `<a href>` + `aria-current="page"`. `Breadcrumb` uses `<nav aria-label="Breadcrumb">` + `<ol>` + `aria-current="page"`.
- **Overlays (`Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Lightbox`):** native `<dialog>` via `.showModal()`, `inert` background, `aria-labelledby` (required) + optional `aria-describedby`, Escape cancel (`AlertDialog` requires explicit action), focus restoration on close. `Lightbox` adds ArrowLeft/ArrowRight gallery navigation.
- **Transient layers (`Popover`, `Tooltip`, `Menu`, `ContextMenu`):** native `popover="auto"` + CSS Anchor Positioning, Escape & light-dismiss; `Menu` implements APG menu button + ArrowUp/ArrowDown/Home/End/typeahead; `Tooltip` uses `role="tooltip"` + `aria-describedby` (never hides critical info).
- **Search & picking (`CommandPalette`):** APG Combobox + Listbox inside `<dialog>` (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`, ArrowUp/ArrowDown/Home/End/Enter/Escape).
- **Selection (`Segmented`, `RadioGroup`, `CheckboxGroup`):** `<fieldset>`/`<legend>` with native radio/checkbox inputs for forms (route-based segmented bars use `NavTabs`).
- **Feedback (`Notice`, `Banner`, `AttentionStrip`, `Toast`, `InlineStatus`):** polite live regions (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) for non-blocking updates; assertive alerts (`role="alert"`) for blocking errors.
- **Data (`ProgressBar`, `Meter`, `Table`, `Timeline`, `Ledger`):** native `<progress>` / `<meter>`, `<th scope>` + `<caption>`, `<ol>` with `<time dateTime>`, `<dl>` for key/value ledgers.
- **Disclosures (`Disclosure`, `Accordion`):** native `<details>`/`<summary>`.

### 3.3 WCAG 2.2 AA (AAA Target on Body Text)

- **Text contrast (`1.4.3` / `1.4.6`):** `≥ 4.5:1` normal text, `≥ 3:1` large text across all 59 themes (`--ink`/`--panel-bg` targets AAA `15:1+`).
- **Non-text contrast (`1.4.11`):** `≥ 3:1` on control boundaries, focus rings, checked switches, slider thumbs, and meaningful icons.
- **Color never alone (`1.4.1`):** status dots, validation errors, and active states always pair color with text, weight, underline, border, icon, or ARIA state.
- **Target size (`2.5.8`):** `≥ 24×24px` desktop minimum (standard `28–32px`); `≥ 44×44px` inside `≤ 560px` mobile viewports.
- **Focus visible & not obscured (`2.4.7`, `2.4.11`, `2.4.13`):** consistent `2px` `:focus-visible` outline (`2px` offset) + `scroll-margin-block` matching sticky bar/dock heights.
- **Reflow & zoom (`1.4.4`, `1.4.10`):** full usability at `200%` text zoom and `320px` CSS width.
- **System preferences:** `@media (prefers-reduced-motion: reduce)` collapses transitions (`0.01ms`); `@media (forced-colors: active)` keeps borders, focus rings (`Highlight`), switches, sliders, and icon masks legible in High Contrast mode; `@media (prefers-contrast: more)` strengthens hairlines.

### 3.4 CSS, Token & Internationalization Standards

- **Logical CSS properties:** `padding-inline`, `margin-inline`, `inset-inline-start`, `inset-inline-end`, `border-inline-start`, `border-inline-end`, `text-align: start` so RTL (`dir="rtl"`) works natively.
- **CSS Cascade Layers (`@layer`):** defined once in `src/framework/sense/layers.css`:
  ```css
  @layer sense.reset, sense.tokens, sense.themes, sense.primitives, app.chrome, app.views;
  ```
- **Modern native CSS only:** Custom Properties, CSS Nesting, CSS Grid (zero `display: flex`), `color-mix()`, CSS Anchor Positioning, Container Queries, and `document.startViewTransition`.
- **DTCG-aligned token spec:** `src/framework/sense/tokens.json` mirrors tokens using W3C Design Tokens (`$value` / `$type` / `$description`) format, cross-checked against CSS.

---

## 4. Complete A–Z Primitive Catalog (`#sense`)

Every reusable primitive lives behind `import { ... } from '#sense'`. App chrome (`Shell`, `Window`, `Rail`, `UserCard`, `Player`) remains in `src/app/views/` and composes these primitives.

### 4.1 Themes, Tokens & Layer System

- `layers.css` — global `@layer` declaration & base reset (`box-sizing`, focus defaults, reduced-motion, forced-colors, scrollbars).
- `tokens.css` — structural, typography, radius, spacing, elevation, motion, z-index, and focus tokens.
- `tokens.json` — machine-readable DTCG token manifest.
- `themes/` — all **59** theme CSS files + `index.ts` (`THEMES`, `DARK_THEMES`, `LIGHT_THEMES`, `DEFAULT_THEME_ID`, cookie constants, `isThemeId`, `findTheme`, `themeStylesheetHref`, `readThemePreferences`).
- **Elevation & Z-Layer Ladder (Tokens + Primitives):**
  - `--layer-0` (`--bg`) → `--layer-1` (`--pane-tint`) → `--layer-2` (`--panel-bg`) → `--layer-3` (`--surface`) → `--layer-4` (`--surface-foot` / `--panel-solid`)
  - `--z-base: 0`, `--z-sticky: 10`, `--z-atmosphere: 20`, `--z-scrim: 58`, `--z-drawer: 62`, `--z-popover: 75`, `--z-tooltip: 80`, `--z-dialog: 86`, `--z-palette: 90`, `--z-toast: 95`
  - `--elev-0` (flat/open canvas), `--elev-1` (hairline + `--rim`), `--elev-2` (card shadow), `--elev-3` (popover/menu shadow), `--elev-4` (dialog/sheet shadow)
  - Primitives: `Layer`, `Surface`, `Well`, `Backdrop`, `Scrim`, `ScrollArea`

### 4.2 Foundations & Layout

| Component        | Purpose                                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| `Canvas`         | Centered max-width open canvas (`narrow`, `default`, `wide`).                    |
| `Container`      | Container-query host wrapper for component-responsive layouts.                   |
| `Stack`          | Vertical CSS Grid rhythm with typed gap tokens (`1–8`).                          |
| `Grid`           | Responsive grid (`cols`, `minItemWidth`, typed gap).                             |
| `Cluster`        | Wrapping horizontal grid cluster for chips/tags/actions.                         |
| `Inline`         | Single-row aligned CSS Grid (`align`, `justify`, `gap`).                         |
| `Split`          | Two-column asymmetric layout (`ratio`, collapses cleanly on mobile).             |
| `Section`        | Open-canvas section container.                                                   |
| `SectionHead`    | Flush-left, iconless section heading + hairline rule + optional trailing action. |
| `Divider`        | Horizontal or vertical hairline rule (`hair`, `faint`, `strong`).                |
| `AspectRatio`    | Intrinsic media framing (`1/1`, `4/3`, `16/9`, `21/9`).                          |
| `VisuallyHidden` | Screen-reader-only utility (`sr-only`).                                          |
| `SkipLink`       | Keyboard jump link to main content landmark.                                     |

### 4.3 Typography

| Component    | Purpose                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------- |
| `Heading`    | Semantic `h1`–`h6` decoupled cleanly from visual scale (`xs`–`xl`, `metric`).             |
| `Text`       | Body copy with tone (`ink`, `muted`, `subtle`, `accent`, `done`, `warn`, `del`) and size. |
| `Eyebrow`    | Mono uppercase label (`10.5px`, tracked).                                                 |
| `Lead`       | Quiet editorial intro line beneath a page heading.                                        |
| `Caption`    | Compact helper/meta caption (`11.5px`).                                                   |
| `Mono`       | Tabular monospace readout (`tabular-nums`).                                               |
| `InlineCode` | Inline code span styled with `--code-bg` / `--code-ink`.                                  |
| `CodeBlock`  | Framed code surface (`--code-bg`, `--code-bar`, optional language + copy button).         |
| `Kbd`        | Keyboard shortcut keycap.                                                                 |
| `Prose`      | Long-form reading typography for articles, wiki pages, threads, and docs.                 |

### 4.4 Actions

| Component      | Purpose                                                                                                                                                                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`       | Variants: `primary` (solid `--btn-bg`/`--btn-fg`), `accent` (soft `--accent-soft`/`--accent-ring`), `ghost` (bordered), `subtle` (borderless hover tint), `danger` (`--del-soft`/`--del`). Sizes: `sm` (`28px`), `md` (`32px`), `lg` (`36px`). Optional `href`, `loading`, `leading`, `trailing`. |
| `ButtonGroup`  | Connected/spaced group of related actions.                                                                                                                                                                                                                                                        |
| `IconButton`   | Square icon-only action (`sm`, `md`, `lg`; `44px` on mobile). Requires `ariaLabel`.                                                                                                                                                                                                               |
| `Link`         | Styled semantic `<a>` (`inline`, `subtle`, `muted`, `accent`, external cue).                                                                                                                                                                                                                      |
| `CopyButton`   | Clipboard copy button with inline copied confirmation & polite live feedback.                                                                                                                                                                                                                     |
| `ToggleButton` | Pressed/unpressed button (`aria-pressed`).                                                                                                                                                                                                                                                        |
| `ActionBar`    | Quiet horizontal action bar for cards, threads, and headers.                                                                                                                                                                                                                                      |

### 4.5 Inputs & Forms

| Component           | Purpose                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Form`              | Styled layout wrapper over `#ui` `Form` with consistent grid rhythm and submit/error slots.                                                                                          |
| `Field`             | Complete control wrapper: `<label htmlFor>`, optional description/hint, validation error, inline `saving`/`saved`/`error` state dot, and `aria-describedby` / `aria-invalid` wiring. |
| `Fieldset`          | Semantic `<fieldset>` + `<legend>` for grouped inputs.                                                                                                                               |
| `Label`             | Standalone accessible form label with optional required cue.                                                                                                                         |
| `Hint`              | Helper text under controls.                                                                                                                                                          |
| `ValidationMessage` | Inline error/warning text with icon + `role="alert"` option.                                                                                                                         |
| `Input`             | Single-line text/email/url/tel input (`--input-well`, `--line`, `--accent-ring` focus, `sm`/`md`/`lg`).                                                                              |
| `PasswordInput`     | Password input with accessible show/hide toggle button.                                                                                                                              |
| `NumberInput`       | Explicit numeric input (for **unbounded** numeric entry only; bounded ranges use `RangeSlider`).                                                                                     |
| `SearchInput`       | Rectangular inline search field with leading search icon + clear button.                                                                                                             |
| `SearchPill`        | Rounded pill search control (`md`/`lg`) matching the open-canvas style.                                                                                                              |
| `InputGroup`        | Input with attached prefix/suffix text, icon, or button slot.                                                                                                                        |
| `Textarea`          | Multi-line input with vertical resize and optional character counter.                                                                                                                |
| `Select`            | Styled native `<select>` with `appearance: none` and custom chevron icon.                                                                                                            |
| `Checkbox`          | Tactile custom-styled checkbox with indeterminate support.                                                                                                                           |
| `CheckboxGroup`     | Grouped checkboxes inside `<fieldset>`/`<legend>`.                                                                                                                                   |
| `Radio`             | Tactile custom-styled radio button.                                                                                                                                                  |
| `RadioGroup`        | Grouped radios inside `<fieldset>`/`<legend>`.                                                                                                                                       |
| `Switch`            | 38×22 tactile `role="switch"` checkbox (`--accent` checked, white knob, exact 3px padding, zero `"On"`/`"Off"` text).                                                                |
| `RangeSlider`       | Filled scrubber `<input type="range">` (`--pct` gradient track) + `<output>` unit readout + `aria-valuetext`.                                                                        |
| `Segmented`         | Tactile pill/surface single-select control (`<fieldset>` + radios for state; use `NavTabs` for links).                                                                               |
| `FileDrop`          | Accessible file picker / dropzone wrapping native `<input type="file">`.                                                                                                             |
| `ColorSwatch`       | Theme-safe color preview swatch with accessible label & selection state.                                                                                                             |

### 4.6 Avatars, Identity & Cards

| Component         | Purpose                                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Avatar`          | Styled wrapper over `#ui` `Avatar` (sizes `xs` `20px` → `xl` `72px`, shape `circle`/`rounded`, `--line-strong` ring, fallback initials). Eliminates all 28 `.avatar` CSS overrides in app views. |
| `AvatarGroup`     | Overlapping/stacked avatar cluster with `+N` overflow counter.                                                                                                                                   |
| `AvatarBadge`     | Corner presence/status dot anchored cleanly to an `Avatar`.                                                                                                                                      |
| `Identity`        | `Avatar` + name + handle/meta row (`compact`, `default`, `profile`).                                                                                                                             |
| `Card`            | Standalone elevated surface (`flat`, `raised`, `interactive`, `ghost`) reserved for drill-down tiles, isolated media/items, and gates — never list soup.                                         |
| `CardHeader`      | Title, optional description, and trailing action slot.                                                                                                                                           |
| `CardTitle`       | Semantic heading inside a card.                                                                                                                                                                  |
| `CardDescription` | Secondary muted copy inside a card.                                                                                                                                                              |
| `CardBody`        | Padded grid body inside a card.                                                                                                                                                                  |
| `CardFooter`      | Hairline-separated footer band inside a card.                                                                                                                                                    |
| `Tile`            | Clickable hub/drill-down surface card with caret Affordance.                                                                                                                                     |
| `GateScreen`      | Centered permission/sign-in/404 panel using `Card`, `Heading`, `Text`, and `Button`.                                                                                                             |

### 4.7 Data Display

| Component      | Purpose                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| `StatusDot`    | 6–7px quiet indicator dot with optional soft halo (`neutral`, `accent`, `done`, `warn`, `del`, `live`).         |
| `Badge`        | Compact count/numeric indicator (e.g., unread count, tab count).                                                |
| `Tag`          | Restrained label pill for exceptions (`Admin`, category, state).                                                |
| `Chip`         | Interactive removable/filter chip (`selected`, `onRemove`).                                                     |
| `MetricStrip`  | Unified horizontal hairline KPI band (not boxed cards).                                                         |
| `Stat`         | Single label / tabular value / subtle delta cell.                                                               |
| `Ledger`       | Open hairline list container (`<dl>` key/value or `<ul>` directory).                                            |
| `LedgerRow`    | Hairline row with optional leading avatar/dot, primary copy, meta parts, and trailing actions.                  |
| `List`         | Clean semantic `<ul>`/`<ol>` list (`plain`, `divided`, `interactive`).                                          |
| `Table`        | Semantic `<table>` with hairline rows, sticky header, `tabular-nums`, and responsive horizontal scroll wrapper. |
| `Timeline`     | Vertical hairline `<ol>` with category-colored dots and `<time dateTime>`.                                      |
| `TimelineItem` | Individual timeline entry with optional expandable `Disclosure` payload.                                        |
| `ProgressBar`  | Sleek 4px native `<progress>` bar with optional inline readout.                                                 |
| `Meter`        | Native `<meter>` gauge (low/optimum/high).                                                                      |
| `Timestamp`    | Semantic `<time dateTime>` with consistent formatting.                                                          |
| `EmptyState`   | Replaces all 17 `.empty` definitions (quiet icon, title, optional body + CTA).                                  |
| `Skeleton`     | Subtle loading placeholder matching line/circle/card geometry.                                                  |
| `Spinner`      | Restrained reduced-motion-safe busy indicator.                                                                  |

### 4.8 Feedback & Status

| Component        | Purpose                                                                              |
| ---------------- | ------------------------------------------------------------------------------------ |
| `Notice`         | Inline feedback banner (`accent`, `done`, `warn`, `del`; `status` vs `alert`).       |
| `Banner`         | Full-width subtle strip (e.g., maintenance mode, offline state).                     |
| `AttentionStrip` | Conditional hairline warning stack (actionable items only).                          |
| `InlineStatus`   | Quiet dot + short label (e.g., live saving/saved/error indicator).                   |
| `Toast`          | Accessible toast viewport & `showToast()` helper (`role="status"` / `role="alert"`). |

### 4.9 Overlays, Disclosures & Navigation

| Component        | Purpose                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dialog`         | Native `<dialog>` modal (`sm`, `md`, `lg`, `fullscreen-sm`) with `DialogHeader`, `DialogBody`, `DialogFooter`. Replaces all 12+ custom `modalScrim` implementations. |
| `AlertDialog`    | Dedicated destructive/confirmation `<dialog>` with explicit cancel/confirm focus management.                                                                         |
| `Drawer`         | Side-sliding `<dialog>` / panel (`start`, `end`) using `--z-drawer`.                                                                                                 |
| `Sheet`          | Bottom sheet (`≤ 560px` handle + safe-area inset) for mobile actions.                                                                                                |
| `Popover`        | Native `popover="auto"` + CSS Anchor Positioning surface.                                                                                                            |
| `Tooltip`        | Accessible `role="tooltip"` floating hint with hover/focus delay & Escape dismiss.                                                                                   |
| `Menu`           | APG Menu button + keyboard-navigable items (`MenuItem`, `MenuSeparator`, `MenuGroup`).                                                                               |
| `ContextMenu`    | Right-click / keyboard-invoked anchored action menu.                                                                                                                 |
| `CommandPalette` | APG Combobox + Listbox inside `<dialog>` (replaces all 5 duplicate `CommandPalette/` folders).                                                                       |
| `Lightbox`       | Native `<dialog>` media gallery viewer (replaces all 3 duplicate `LightboxDialog/` folders).                                                                         |
| `Disclosure`     | Native `<details>`/`<summary>` collapsible (danger zones, metadata, advanced options).                                                                               |
| `Accordion`      | Stacked `Disclosure` group (independent or exclusive via native `name` attribute).                                                                                   |
| `Breadcrumb`     | `<nav aria-label="Breadcrumb">` trail with `aria-current="page"`.                                                                                                    |
| `Tabs`           | In-page APG `tablist`/`tab`/`tabpanel`.                                                                                                                              |
| `NavTabs`        | Route-link tab bar (`<nav aria-label>` + `aria-current="page"`, `underline` or `pill`).                                                                              |
| `Pagination`     | `<nav aria-label="Pagination">` with previous/next, page numbers, and `aria-current="page"`.                                                                         |
| `PaneNav`        | Generic sidebar nav group/item/count primitive (`NavGroup`, `NavItem`).                                                                                              |
| `Topbar`         | Generic header slot bar (`start`, `center`, `end`).                                                                                                                  |
| `Stepper`        | Ordered step indicator with `aria-current="step"`.                                                                                                                   |

---

## 5. Directory Layout (`src/framework/sense/`)

```text
src/framework/sense/
├── index.ts                 # Public runtime barrel (#sense) — never exports bench/, story.tsx, or tests
├── layers.css               # @layer cascade declaration + base reset + reduced-motion + forced-colors
├── tokens.css               # Structural, type, radius, spacing, elevation, layer, z-index, motion, focus
├── tokens.json              # DTCG-aligned token spec
├── _internal/               # Pure stateless helpers (id, focus-return, contrast, clipboard) — no CSS
├── themes/                  # 59 theme CSS files + index.ts (registry, cookies, readThemePreferences, themeStylesheetHref)
│   ├── index.ts
│   ├── espresso.css
│   ├── oled.css
│   └── ... (59 total, 100% 37-token parity)
├── Button/                  # Each component is strictly isolated:
│   ├── index.tsx            #   Markup + strict prop types
│   ├── style.css            #   Token-only scoped CSS module (zero cross-component imports)
│   ├── browser.ts           #   Optional client event handlers
│   └── story.tsx            #   Dev-only Sense Bench story metadata & variants
├── IconButton/
├── Input/
├── SearchPill/
├── Field/
├── Switch/
├── RangeSlider/
├── Select/
├── Checkbox/
├── Radio/
├── Avatar/
├── Card/
├── Dialog/
├── AlertDialog/
├── Drawer/
├── Sheet/
├── Popover/
├── Tooltip/
├── Menu/
├── CommandPalette/
├── Lightbox/
├── ... (every primitive listed in §4)
├── bench/                   # DEV-ONLY — omitted from production builds, manifests, and routes
│   ├── index.tsx            # /sense catalog home
│   ├── ComponentPage.tsx    # /sense/:component
│   ├── TokensPage.tsx       # /sense/tokens
│   ├── MatrixPage.tsx       # /sense/matrix
│   ├── style.css
│   └── browser.ts
└── sense.unit.test.tsx      # DEV-ONLY automated SSR, APG, WCAG, icon, theme & isolation tests
```

---

## 6. Themes Migration Into Sense

Moving themes from `src/app/` into `src/framework/sense/themes/`:

1. Move all **59 CSS files** from `src/app/public/themes/*.css` → `src/framework/sense/themes/*.css`.
2. Move `src/app/views/ThemePicker/themes.ts` → `src/framework/sense/themes/index.ts`, exported from `#sense`.
3. `buildClientAssets()` in `src/framework/plugins/assets.ts` emits `src/framework/sense/themes/*.css` → `dist/static/sense/themes/<id>.css` on **both dev and prod builds**.
4. `themeStylesheetHref(id)` returns `/static/sense/themes/${findTheme(id).id}.css` (kept cleanly separate from dev-only `/sense` workbench routes).
5. Delete `src/app/public/themes/` and `src/app/views/ThemePicker/themes.ts` — no duplicates or redirect shims.
6. Update existing references:
   - `src/app/views/Shell/index.tsx`
   - `src/app/views/Auth/Account/index.tsx`
   - `src/app/views/ThemePicker/{index,Gallery,Topbar,api,ThemeCard/api}.*`
   - `src/framework/server.unit.test.tsx` (lines 65 & 406: update `/public/themes/espresso.css` → `/static/sense/themes/espresso.css`)
   - Verify `src/framework/plugins/plugins.unit.test.ts` (`ThemePicker/toggle` scope remains intact since `ThemePicker` view stays in `src/app/views/`).

---

## 7. Enforcement & Bun 1.5 Integration

### 7.1 Subpath Import (`package.json`)

```json
"imports": {
  "#context": "./src/framework/context.ts",
  "#jsx/jsx-runtime": "./src/framework/jsx.ts",
  "#database": "./src/framework/database.ts",
  "#uploads": "./src/framework/uploads.ts",
  "#ui": "./src/framework/ui/index.ts",
  "#sense": "./src/framework/sense/index.ts"
}
```

`bunfig.toml`'s existing `import/order` rule already groups `#*` as `internal`.

### 7.2 Framework Plugin Updates (Minimal, Bun 1.5 Native)

1. **`src/framework/plugins/css.ts`** — accept `[viewsDir, senseDir]` so CSS modules inside `src/framework/sense/` compile with native `loader: 'css'`.
2. **`src/framework/plugins/views.ts`** —
   - Resolve named imports from `#sense` in `collectViewAssetFiles` by parsing `src/framework/sense/index.ts`'s export map, walking **only** the imported components so every route ships minimal, tree-shaken CSS/JS/icons.
   - Discover `src/framework/sense/bench/` routes **only** when dev mode is enabled (`Bun.env.SENSE_BENCH === '1'` or `Bun.env.NODE_ENV === 'development'`, always off when `NODE_ENV === 'production'`).
3. **`src/framework/plugins/events.ts` & `src/framework/plugins/assets.ts`** —
   - Scope `src/framework/sense/<Component>/browser.ts` handlers as `sense/<Component>`.
   - Copy/emit `src/framework/sense/themes/*.css` → `dist/static/sense/themes/<id>.css` on every build.
   - Exclude `src/framework/sense/bench/`, `**/story.tsx`, and `**/*.unit.test.tsx` from production builds and `manifest.json`.
4. **`src/framework/plugins/icons.ts`** — automatically includes icons from every imported Sense component via `route.files`, keeping SSR/navigation `<style id="icon-styles">` and route sprites complete while excluding bench-only icons from production.

### 7.3 `oxlint.rules.ts` Rules (TS/TSX)

- **`sense/no-deep-sense-import`** — forbid deep relative imports into `src/framework/sense/`; require `#sense`.
- **`sense/no-bench-import-in-app`** — forbid importing `bench/` or `story.tsx` from app views or `src/framework/sense/index.ts`.
- **`sense/no-cross-component-import`** — forbid a Sense component from importing another Sense component's `style.css` or internals (enforces strict component isolation).
- **`sense/require-icon-button-label`** — require `ariaLabel` on `<IconButton>`.
- **`sense/require-button-type`** — require explicit `type` on raw `<button>`.
- **`sense/no-raw-dialog-scrim`** — disallow custom `role='dialog'` / `modalScrim` divs in app views; require `#sense` `Dialog` / `AlertDialog` / `CommandPalette` / `Lightbox`.
- **`sense/no-clickable-non-interactive`** — flag `onclick` on `<div>`/`<span>`/`<li>` without interactive semantics.
- **`sense/require-story`** — every Sense component folder with `index.tsx` contains a matching `story.tsx`.

### 7.4 `scripts/check-sense.ts` (CSS, Tokens, Standards & Ratchet Gate)

Run via `bun run check:ui`:

1. **Pure Grid gate:** zero `display: flex` / `inline-flex` outside the shrinking baseline.
2. **Token purity gate:** zero raw hex/rgb color literals outside `themes/` and `tokens.css` (explicit `/* WHY: ... */` allowlist only for genuine swatch/media exceptions).
3. **Rogue alias gate:** zero `--warn-color`, `--ok-color`, `--tone-good`, `--live-color`, `--solved*`.
4. **Duplicate primitive class gate:** fail when `src/app/views/` re-declares banned primitive class names (`.iconBtn`, `.ghostBtn`, `.primaryBtn`, `.avatar`, `.modalScrim`, `.searchPill`, `.switch`, `.rangeSlider`, `.segBar`, `.empty`) outside `#sense`.
5. **59-theme parity & WCAG contrast gate:** all 59 themes define all 37 contract tokens and meet `≥ 4.5:1` text / `≥ 3:1` non-text contrast.
6. **`z-index` & elevation gate:** zero raw numeric `z-index` values outside `tokens.css`.
7. **Component isolation gate:** fail if any `src/framework/sense/<A>/` file imports from `../<B>/style.css`.
8. **Cascade & a11y CSS gate:** verify `@layer`, flag `!important` outside `[hidden]` / `prefers-reduced-motion`, confirm `forced-colors` and `prefers-reduced-motion` blocks exist, and check logical properties.
9. **Production isolation gate:** verify production `buildClientAssets()` output contains zero `bench`, `story`, or workbench entries.

During migration, `scripts/sense-baseline.json` holds only pre-existing unmigrated exceptions so new code can never regress. At completion, the baseline reaches `0` entries and is deleted.

---

## 8. **Sense Bench** — Dev-Only Workbench & Standards Test Suite

### 8.1 Build-Time Dev Isolation

Because both `"dev"` and `"start"` in `package.json` run `sh scripts/start.sh`, dev-only discovery is gated explicitly at build/discovery time (`Bun.env.SENSE_BENCH === '1'` or `Bun.env.NODE_ENV === 'development'`, always disabled when `NODE_ENV === 'production'`). Production builds emit **zero** `/sense` routes, **zero** bench CSS/JS, **zero** story files, and **zero** bench-only icons.

### 8.2 Story Contract (`src/framework/sense/<Name>/story.tsx`)

Auto-discovered in dev/test via `Bun.Glob('*/story.tsx')`:

```ts
export const meta = {
  id: 'button',
  title: 'Button',
  group: 'Actions',
  status: 'stable', // 'stable' | 'draft'
  pattern: 'Button', // WAI-ARIA APG pattern
  summary: 'Action trigger across primary, accent, ghost, subtle, and danger variants.',
  tokens: ['--btn-bg', '--btn-fg', '--accent-soft', '--accent-ring', '--line', '--del-soft'],
  a11y: [
    'Defaults to type="button" unless submit or href',
    '44px minimum hit target inside <=560px viewports',
  ],
  keyboard: [
    { key: 'Enter / Space', action: 'Activate button' },
    { key: 'Tab', action: 'Move focus with visible outline' },
  ],
}

export const stories = [
  { id: 'variants', title: 'Variants', render: () => ... },
  { id: 'sizes', title: 'Sizes', render: () => ... },
  { id: 'states', title: 'Disabled & Busy', render: () => ... },
  { id: 'long-label', title: 'Long Label Overflow', render: () => ... },
  { id: 'with-icons', title: 'With Icons', render: () => ... },
]
```

### 8.3 Workbench Routes & Controls (Dev Only)

- `/sense` — grouped catalog sidebar (search, status dots, coverage counts) + live stage.
- `/sense/:component` — isolated component specimen (`Preview` + `Spec` tabs: props, APG pattern, keyboard table, WCAG checklist, tokens, copyable `#sense` import).
- `/sense/tokens` — live swatch & elevation ladder sheet + DTCG `tokens.json` viewer.
- `/sense/matrix` — side-by-side multi-theme & contrast matrix (`Espresso`, `OLED Black`, `Pure White`, `Newsprint`, `Broadsheet`, `Velvet`, `Indigo`, `Vellum`).
- **Live controls:** all 59 themes + dark/light flip + glow toggle, viewport switcher (`100%` / `780px` / `390px` / `320px` reflow inside a resizable `<iframe>`), `LTR`/`RTL` toggle, surface elevation toggle (`layer-0` → `layer-4`), and stress toggle (`200%` zoom, long strings, error/empty states).

### 8.4 Automated Unit & Compliance Tests (`src/framework/sense/sense.unit.test.tsx`)

Run via `"$HOME/.bun/bin/bun" test`:

1. **SSR Render Contract** — every component and story variant renders cleanly.
2. **Icon Integrity** — every `<Icon>` in every story exists in `@phosphor-icons/core` and resolves in `buildIconStylesCss`.
3. **WAI-ARIA & APG Contracts** — verifies roles, states, labels, and associations (`Switch`, `RangeSlider`, `Tabs`, `NavTabs`, `Dialog`, `AlertDialog`, `CommandPalette`, `Breadcrumb`, `Notice`, `IconButton`, `Field`, `ProgressBar`, `Meter`, `Table`, `Avatar`).
4. **WCAG 2.2 Contrast & 59-Theme Parity** — asserts 37/37 tokens in every theme plus `≥ 4.5:1` text / `≥ 3:1` non-text contrast.
5. **CSS Standards & Isolation** — asserts `@layer`, zero `display: flex`, zero raw hex outside `themes/` & `tokens.css`, `prefers-reduced-motion`, `forced-colors`, target-size minimums (`24px` desktop, `44px` mobile), and zero cross-component stylesheet imports.
6. **Story, Export & Token Sync** — every component folder has `story.tsx`, exports cleanly from `index.ts` (never exporting `bench/` or `story.tsx`), and `tokens.json` matches `tokens.css`.
7. **Prod Isolation** — builds with bench disabled and verifies zero `bench`/`story`/workbench entries exist in routes, static output, or manifest.

---

## 9. `AGENTS.md` Update

Add the following section to `/AGENTS.md` once Phase 1 lands:

```markdown
## Sense UI Library (`#sense`)

- **Always use `#sense` primitives first** (`src/framework/sense/`) for buttons, inputs, forms, selects, switches, sliders, avatars, cards, layers, badges, tags, status dots, ledgers, tables, timelines, tabs, breadcrumbs, disclosures, tooltips, popovers, menus, dialogs, drawers, sheets, command palettes, lightboxes, notices, toasts, typography, and layout.
- **Never duplicate UI primitive CSS in `src/app/views/`.** Views own domain layout, server actions, app chrome (`Shell`, `Window`, `Rail`, `UserCard`, `Player`), and genuinely unique feature widgets only.
- **Extend Sense properly when needed.** If a view genuinely needs a missing primitive, variant, token, or bug fix, add/fix it inside `src/framework/sense/<Name>/` with its own isolated `style.css` and `story.tsx` — do not hack one-off CSS in the view.
- **Keep every Sense component strictly isolated.** Do not import another component's `style.css`, and prefer separate small components over multi-flag mega-components.
- **Keep themes in `src/framework/sense/themes/`.** All 59 themes must preserve full 37-token parity and WCAG 2.2 AA contrast.
- **Keep Sense Bench and tests dev-only.** Never import from `src/framework/sense/bench/` or `story.tsx` in application code or runtime exports.
```

---

## 10. No-Cruft Rules

- Delete every replaced primitive CSS block (`.iconBtn`, `.ghostBtn`, `.primaryBtn`, `.avatar`, `.card`, `.input`, `.select`, `.switch`, `.rangeSlider`, `.searchPill`, `.modalScrim`, `.empty`, `.segBar`, `.tab`) as each view migrates; delete empty `style.css` files entirely.
- Delete `src/app/public/themes/` and `src/app/views/ThemePicker/themes.ts` immediately when themes move to `src/framework/sense/themes/`.
- Delete duplicate folders as replacements land: **5** `CommandPalette/` folders, **3** `LightboxDialog/` folders, and `Admin/shared/layout.css` (854 lines).
- Delete rogue variable names (`--warn-color`, `--ok-color`, `--tone-good`, `--live-color`, `--solved*`) on contact.
- Delete `scripts/sense-baseline.json` once it reaches `0` entries.
- Confirm with the user before deleting existing feature/demo routes (`src/app/views/_dev_examples/`, `AccountMock/`).

---

## 11. Phased Execution Roadmap

| Phase                                              | Scope                                                                                                                                       | Deliverables & Deletions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Exit Gate                                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Phase 1 — Foundation**                           | Alias, plugins, themes, layers, tokens, guardrails, `AGENTS.md`                                                                             | Add `#sense` to `package.json`; update `css.ts`, `views.ts` (named-import tree-shaking + dev-only bench discovery), `events.ts`, `assets.ts` (emit `dist/static/sense/themes/*.css`, exclude `bench`/`story`/`unit.test` from prod); move 59 themes + `themes.ts` → `src/framework/sense/themes/` (update 8 imports + `server.unit.test.tsx`); create `layers.css`, `tokens.css`, `tokens.json`, `_internal/`; add `oxlint.rules.ts` rules + `scripts/check-sense.ts` + `scripts/sense-baseline.json`; add the Sense section to `AGENTS.md`. | `check:ui`, `oxlint`, `bun check`, `bun test` green; themes serve from `/static/sense/themes/*`; zero prod bench output.             |
| **Phase 2 — Full Primitive Library & Sense Bench** | Complete A–Z primitives (§4) + dev-only `bench/`                                                                                            | Build every isolated primitive in `src/framework/sense/` with own `index.tsx`, `style.css`, optional `browser.ts`, and `story.tsx`. Build dev-only `/sense`, `/sense/:component`, `/sense/tokens`, `/sense/matrix`, and `sense.unit.test.tsx`.                                                                                                                                                                                                                                                                                               | 100% APG/WCAG/contrast/icon/isolation/prod-isolation tests green; verified across 8 themes, LTR/RTL, `320px`/`390px`/`780px`/`100%`. |
| **Phase 3 — App Chrome & Admin Pilot**             | `Shell`, `Window`, `Rail`, `UserCard`, `Player` + `Admin` (7 CSS)                                                                           | Keep chrome in `src/app/views/` and refactor its internals onto `#sense` primitives (buttons, surfaces, layers, tooltips, popovers, avatars, tokens, `SkipLink`). Migrate all 10 Admin routes; dissolve `Admin/shared/layout.css` (854 lines).                                                                                                                                                                                                                                                                                               | Chrome + all 10 Admin routes live-verified; zero missing icons; keyboard & landmarks clean.                                          |
| **Phase 4 — Small Views**                          | `NotFound` (1), `Profile` (1), `Auth` (2), `ThemePicker` (5), `Homepage` (5)                                                                | Migrate to `#sense` forms, inputs, cards, avatars, `GateScreen`, `SectionHead`, `Ledger`, `SearchPill`. Clears **29 of 34** `display: flex` leaks (`Auth/Account` 17 + `Profile` 12 + `UserCard` 3).                                                                                                                                                                                                                                                                                                                                         | Baseline drops sharply; verified dark + light + mobile reflow.                                                                       |
| **Phase 5 — Major Suites** _(in order of payoff)_  | 1. `Blog` (7) & `Events` (13)<br>2. `Hangouts` (12) & `Chat` (10)<br>3. `Marketplace` (13) & `Wiki` (13)<br>4. `Social` (19) & `Forum` (22) | One suite per pass. Remove all **5** `CommandPalette/` clones, all **3** `LightboxDialog/` clones, all `.modalScrim` clones, all rogue aliases, all duplicated inputs/buttons/cards/avatars, and final **2** `display: flex` leaks (`Forum/ThreadRow`).                                                                                                                                                                                                                                                                                      | Each suite passes live route check, icon check, `oxlint`, APG/keyboard spot-check, and shrinks `sense-baseline.json`.                |
| **Phase 6 — Lock & Clean**                         | `_dev_examples` decision + final lock                                                                                                       | Confirm migrating vs removing `_dev_examples` (17 CSS) and `AccountMock/`. Verify `sense-baseline.json` hits `0` entries and **delete it**. Promote all lint/check rules to hard errors.                                                                                                                                                                                                                                                                                                                                                     | Zero cruft, zero baseline, full `oxlint` + `check:ui` + `bun check` + `bun test` + prod-isolation audit green.                       |

---

## 12. Success Metrics

| Metric                                                                  |                          Baseline |                                                                                          Target |
| ----------------------------------------------------------------------- | --------------------------------: | ----------------------------------------------------------------------------------------------: |
| View CSS files                                                          |                               157 |                       **~45–65** (domain layout only; all primitives in `src/framework/sense/`) |
| Total view CSS size                                                     |             635 KB (36,601 lines) |                                                               **~45–60% reduction** in view CSS |
| Duplicate `.iconBtn` / `.ghostBtn` / `.primaryBtn` / `.avatar` in views |                 53 / 40 / 37 / 28 |                                                                               **0 / 0 / 0 / 0** |
| Duplicate `CommandPalette` / `LightboxDialog` folders                   |                             5 / 3 |                                                                                       **0 / 0** |
| Custom `div` modal scrims                                               |                               12+ |                                                                  **0** (100% native `<dialog>`) |
| `display: flex` occurrences                                             |                                34 |                                                                                           **0** |
| Rogue variable aliases (`--warn-color`, `--ok-color`, etc.)             |                          45+ uses |                                                                                           **0** |
| Raw hex literals in view CSS                                            |                          51 files |                                                **0** (except documented media/swatch allowlist) |
| Component isolation                                                     |           Coupled/copy-pasted CSS |                     **100%** isolated `#sense` modules, zero cross-component stylesheet imports |
| Standards compliance                                                    |                   Ad-hoc per view | **100%** of `#sense` primitives pass APG, WCAG 2.2 AA, RTL/logical CSS, `@layer`, & DTCG checks |
| Production bench/test bytes                                             |                               N/A |                                                               **0 bytes** (build-time excluded) |
| Theme contract parity                                                   | 59/59 in `src/app/public/themes/` |                              **59/59** in `src/framework/sense/themes/` (guarded automatically) |
