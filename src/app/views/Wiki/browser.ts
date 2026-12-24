interface WikiMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

interface WikiRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

interface WikiPage {
  id: string
  title: string
  folder: string
  icon: string
  authorId: string
  status: 'verified' | 'stale' | 'draft'
  pinned: boolean
  banner: string
  updatedAt: string
  isCustom?: boolean
  body: string
  revisions: WikiRevision[]
}

interface PrivateNote {
  text: string
  at: string
}

interface VaultPayload {
  schema: string
  pages: WikiPage[]
  notes: Record<string, PrivateNote[]>
  feedback: Record<string, string>
}

interface DiffPart {
  added?: boolean
  removed?: boolean
  value: string
}

interface DiffRow {
  kind: 'add' | 'del' | 'ctx'
  a: number | ''
  b: number | ''
  txt: string
}

interface MarkedLike {
  parse?: (md: string, opts?: Record<string, unknown>) => string
  marked?: {
    parse: (md: string, opts?: Record<string, unknown>) => string
  }
}

interface DOMPurifyLike {
  sanitize: (html: string, opts?: Record<string, unknown>) => string
}

interface DiffLike {
  diffLines?: (a: string, b: string) => DiffPart[]
}

interface GraphNode {
  id: string
  title: string
  folder: string
  deg: number
  x?: number
  y?: number
  fx?: number | null
  fy?: number | null
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
}

interface D3SimulationLike {
  force: (name: string, forceObj: unknown) => D3SimulationLike
  on: (event: string, fn: () => void) => D3SimulationLike
  alphaTarget: (val: number) => D3SimulationLike
  restart: () => D3SimulationLike
  stop: () => void
}

interface D3SelectionLike {
  selectAll: (selector: string) => D3SelectionLike
  data: (items: unknown[]) => D3SelectionLike
  enter: () => D3SelectionLike
  append: (tag: string) => D3SelectionLike
  remove: () => D3SelectionLike
  attr: (
    name: string,
    val: string | number | ((d: never) => string | number)
  ) => D3SelectionLike
  text: (val: (d: never) => string) => D3SelectionLike
  call: (behavior: unknown) => D3SelectionLike
  classed: (
    name: string,
    val: boolean | ((d: never) => boolean)
  ) => D3SelectionLike
  on: (
    event: string,
    fn: (ev: Event, d: never) => void
  ) => D3SelectionLike
}

interface D3DragLike {
  on: (
    event: string,
    fn: (ev: { active: number; x: number; y: number }, d: GraphNode) => void
  ) => D3DragLike
}

interface D3ZoomLike {
  scaleExtent: (ext: [number, number]) => D3ZoomLike
  on: (
    event: string,
    fn: (ev: { transform: string }) => void
  ) => D3ZoomLike
}

interface D3ForceLinkLike {
  id: (fn: (d: GraphNode) => string) => D3ForceLinkLike
  distance: (d: number) => D3ForceLinkLike
}

interface D3ForceManyBodyLike {
  strength: (s: number) => D3ForceManyBodyLike
}

interface D3ForceAxisLike {
  strength: (s: number) => D3ForceAxisLike
}

interface D3Like {
  select: (el: Element) => D3SelectionLike
  zoom: () => D3ZoomLike
  drag: () => D3DragLike
  forceSimulation: (nodes: GraphNode[]) => D3SimulationLike
  forceLink: (links: GraphLink[]) => D3ForceLinkLike
  forceManyBody: () => D3ForceManyBodyLike
  forceCenter: (x: number, y: number) => unknown
  forceCollide: (r: number) => unknown
  forceX?: (x: number) => D3ForceAxisLike
  forceY?: (y: number) => D3ForceAxisLike
}

interface WikiGlobals {
  marked?: MarkedLike
  DOMPurify?: DOMPurifyLike
  Diff?: DiffLike
  d3?: D3Like
}

type ViewMode = 'read' | 'edit' | 'diff' | 'graph'
type CtxTab = 'outline' | 'links' | 'notes'
type EditorPane = 'source' | 'split' | 'preview'
type DiffMode = 'unified' | 'side'
type GraphScope = 'global' | 'local'
type TypePrefKey = 'font' | 'size' | 'width'

interface WikiCommand {
  label: string
  meta: string
  run: () => void
}

interface WikiEls {
  treePane: HTMLElement | null
  treeList: HTMLElement | null
  treeCount: HTMLElement | null
  treeSearchInput: HTMLInputElement | null
  modeTabsEl: HTMLElement | null
  modeGlider: HTMLElement | null
  bcFolder: HTMLElement | null
  bcTitle: HTMLElement | null
  stageStatusPill: HTMLElement | null
  zenBtn: HTMLButtonElement | null
  viewRead: HTMLElement | null
  viewEdit: HTMLElement | null
  viewDiff: HTMLElement | null
  viewGraph: HTMLElement | null
  readScroll: HTMLElement | null
  staleBanner: HTMLElement | null
  docBanner: HTMLElement | null
  docBannerImg: HTMLImageElement | null
  docIcon: HTMLElement | null
  docFolderTag: HTMLElement | null
  docPinBtn: HTMLButtonElement | null
  docTitle: HTMLElement | null
  docMetaRow: HTMLElement | null
  docBody: HTMLElement | null
  docBacklinksFoot: HTMLElement | null
  fbHelpfulBtn: HTMLButtonElement | null
  fbStaleBtn: HTMLButtonElement | null
  dfStatus: HTMLElement | null
  prevPageBtn: HTMLButtonElement | null
  prevPageTitle: HTMLElement | null
  nextPageBtn: HTMLButtonElement | null
  nextPageTitle: HTMLElement | null
  edTitleInput: HTMLInputElement | null
  edTextarea: HTMLTextAreaElement | null
  edPrevTitle: HTMLElement | null
  edPreviewBody: HTMLElement | null
  edSaveState: HTMLElement | null
  edStats: HTMLElement | null
  wikiSuggest: HTMLElement | null
  diffFromSelect: HTMLSelectElement | null
  diffToSelect: HTMLSelectElement | null
  diffStatAdd: HTMLElement | null
  diffStatDel: HTMLElement | null
  diffRevMeta: HTMLElement | null
  diffOutput: HTMLElement | null
  graphLegend: HTMLElement | null
  graphStat: HTMLElement | null
  graphStage: HTMLElement | null
  graphSvg: SVGSVGElement | null
  graphHud: HTMLElement | null
  graphFallback: HTMLElement | null
  contextPane: HTMLElement | null
  ctxPanelOutline: HTMLElement | null
  ctxPanelLinks: HTMLElement | null
  ctxPanelNotes: HTMLElement | null
  linksCountBadge: HTMLElement | null
  tocList: HTMLElement | null
  metaCard: HTMLElement | null
  ctxVerifyBtn: HTMLButtonElement | null
  ctxDeleteBtn: HTMLButtonElement | null
  privateNoteForm: HTMLFormElement | null
  privateNoteInput: HTMLTextAreaElement | null
  privateNotesList: HTMLElement | null
  typePopover: HTMLElement | null
  typeTrigger: HTMLButtonElement | null
  memberCardPop: HTMLElement | null
  drawerScrim: HTMLElement | null
  newPageModal: HTMLElement | null
  newPageForm: HTMLFormElement | null
  npTitle: HTMLInputElement | null
  npFolder: HTMLSelectElement | null
  npStatus: HTMLSelectElement | null
  npTemplate: HTMLSelectElement | null
  commitModal: HTMLElement | null
  commitForm: HTMLFormElement | null
  cmNote: HTMLInputElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface WikiState {
  pages: WikiPage[]
  privateNotes: Record<string, PrivateNote[]>
  feedbackMap: Record<string, string>
  collapsedFolders: Set<string>
  activePageId: string
  view: ViewMode
  ctxTab: CtxTab
  treeQuery: string
  editorPane: EditorPane
  diffMode: DiffMode
  graphScope: GraphScope
  dirtyTimer: ReturnType<typeof setTimeout> | null
  d3Sim: D3SimulationLike | null
  mdReady: boolean
  markedLib: ((md: string, opts?: Record<string, unknown>) => string) | null
  purifyLib: DOMPurifyLike | null
  palIdx: number
  scrollRaf: number | null
}

interface WikiCtx {
  root: HTMLElement
  els: WikiEls
  state: WikiState
  ac: AbortController
  ro: ResizeObserver | null
}

const MARKED_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/marked/16.2.0/lib/marked.umd.min.js'
const PURIFY_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.5.1/purify.min.js'
const DIFF_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/jsdiff/9.0.0/diff.min.js'
const D3_JS =
  'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.2/d3.min.js'

const STORAGE_KEY = 'tempo_wiki_vault_v1'
const FOLDERS = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]
const FOLDER_VAR: Record<string, string> = {
  'Start Here': '--g-start',
  'Community Norms': '--g-norms',
  'Design System': '--g-design',
  Engineering: '--g-eng',
  'Events & Ops': '--g-ops'
}

const MEMBERS: Record<string, WikiMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Low-fatigue reading systems, color polarity, and calm tokens.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Local-first storage, browser compositors, and zero-telemetry tools.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    bio: 'Optical typography, theme audits, and daylight legibility.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Accessibility, event checklists, and community governance.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Curating Tempo handbooks, listening rooms, and salons.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const SEED_PAGES: WikiPage[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tempo Handbook',
    folder: 'Start Here',
    icon: 'H',
    authorId: 'nina',
    status: 'verified',
    pinned: true,
    banner:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-18',
    body: `> [!TIP]
> Everything in this handbook is editable locally, linked with \`[[double brackets]]\`, and exportable as plain Markdown or one portable JSON vault.

Tempo is built around **calm, user-owned tools**. Forum answers scroll away and chat evaporates, so evergreen decisions and guides live right here.

## Quick start checklist

- [x] Read [[Privacy & Compact Cards]] before inviting guests
- [ ] Review [[Theme & Contrast Standards]] when adding a color preset
- [ ] Bookmark [[Local-First Storage Spec]] for backup format details
- [ ] Explore the interactive **Graph** view to spot unlinked pages

## How the handbook is organized

| Section | Purpose | Review cycle |
| --- | --- | --- |
| Start Here | Onboarding and writing rules | Quarterly |
| Community Norms | Privacy, opt-out directory, care | Every 90 days |
| Design System | Tokens, spacing, surface craft | Per release |
| Engineering | Storage schemas & frame pacing | Per milestone |
| Events & Ops | Physical, virtual, and hybrid hosting | Before salons |

## Core principles

1. **Zero dark patterns.** Never gate reading behind logins or engagement streaks.
2. **Evergreen dates.** Every doc shows when a human last verified it. Outdated notes raise a calm warning instead of quietly misleading readers.
3. **Plain ownership.** See [[Zero-Noise Surface Policy]] for why visual clarity matters more than decorative effects.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-04',
        authorId: 'nina',
        note: 'Initial handbook index',
        body: 'Welcome to Tempo.\n\n## How the handbook is organized\n\nStart reading [[Privacy & Compact Cards]] and [[Theme & Contrast Standards]].'
      },
      {
        id: 'r2',
        date: '2026-12-18',
        authorId: 'nina',
        note: 'Added onboarding checklist & review table',
        body: ''
      }
    ]
  },
  {
    id: 'privacy-cards',
    title: 'Privacy & Compact Cards',
    folder: 'Community Norms',
    icon: 'P',
    authorId: 'claire',
    status: 'verified',
    pinned: true,
    banner: '',
    updatedAt: '2026-12-15',
    body: `> [!NOTE]
> Full-blown public user profiles duplicate information, invite comparison, and feel invasive. Tempo replaces them with small, opt-out member cards.

## What a compact card includes

- Display name, handle, and community role
- Optional short one-line note written by the member
- City or timezone **only** if explicitly enabled
- Mutual events count when viewing an event guest list

## What we refuse to show

- Follower counts or "popular member" leaderboards
- Public contribution heatmaps or "last seen online" timestamps
- Aggregated cross-app post dossiers

When people join an event from [[Hosting Physical & Hybrid Events]], they can toggle **Show my card in attendee list** independently on every RSVP. Guests who opt out still count toward capacity as private attendees.

See also: [[Moderation & Conflict Care]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-10-20',
        authorId: 'claire',
        note: 'Drafted opt-out policy',
        body: 'Members may hide their card from directories at any time.\n\nNo public follower counts.'
      },
      {
        id: 'r2',
        date: '2026-12-15',
        authorId: 'claire',
        note: 'Clarified per-RSVP visibility & mutual events',
        body: ''
      }
    ]
  },
  {
    id: 'moderation-care',
    title: 'Moderation & Conflict Care',
    folder: 'Community Norms',
    icon: 'M',
    authorId: 'claire',
    status: 'stale',
    pinned: false,
    banner: '',
    updatedAt: '2026-08-29',
    body: `> [!WARNING]
> This guide has not been re-verified since August 2026. Review escalation steps before the January townhall.

We favor quiet, restorative conversation over public call-outs. Most friction comes from missing context rather than malice.

## Response checklist

- [ ] Pause and read the full thread before stepping in
- [ ] Offer a private note first when the issue is tone or clarity
- [ ] Record durable policy clarifications back in [[Privacy & Compact Cards]]
- [ ] Rotate moderation stewardship every quarter to prevent burnout

## Unresolved edge cases

Anonymous Q&A during [[Hosting Physical & Hybrid Events]] protects shy attendees, so stewards should review flagged submissions without trying to de-anonymize them.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-08-29',
        authorId: 'claire',
        note: 'Initial moderation notes',
        body: ''
      }
    ]
  },
  {
    id: 'theme-contrast',
    title: 'Theme & Contrast Standards',
    folder: 'Design System',
    icon: 'T',
    authorId: 'hana',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-17',
    body: `Every Tempo app ships **Espresso**, **OLED Black**, and **Pure White** as anchor baselines, plus editorial themes tuned to that tool's purpose.

## Contrast minimums

| Token pair | Minimum ratio | Target |
| --- | --- | --- |
| \`--ink\` on \`--panel-solid\` | 7.0 : 1 (AAA) | 14+ : 1 |
| \`--ink-2\` on \`--surface\` | 6.0 : 1 | 9+ : 1 |
| \`--ink-3\` on \`--panel-solid\` | 4.5 : 1 (AA) | 5.2+ : 1 |

## Code-well polarity

Never drop a dark \`#1e1e1e\` rectangle into a warm paper theme. Bind \`--code-bg\`, \`--code-bar\`, and \`--code-ink\` directly inside every theme block:

\`\`\`css
.shell[data-preset="peach"] {
  --code-bg: #f3e9e2;
  --code-bar: #e8dbd2;
  --code-ink: #241712;
}
\`\`\`

Pair this with [[Zero-Noise Surface Policy]] and [[Compositor & Scroll Performance]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-12',
        authorId: 'hana',
        note: 'Initial contrast table',
        body: 'Target 4.5:1 on body text.\n\nKeep code wells light in light themes.'
      },
      {
        id: 'r2',
        date: '2026-12-17',
        authorId: 'hana',
        note: 'Added AAA baseline & Peach token example',
        body: ''
      }
    ]
  },
  {
    id: 'zero-noise',
    title: 'Zero-Noise Surface Policy',
    folder: 'Design System',
    icon: 'Z',
    authorId: 'maya',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-14',
    body: `Decorative SVG grain overlays and thick translucent borders mask weak value hierarchy and hurt laptop battery life.

## Three rules

1. **Continuous datum hairline.** All top chrome across sidebars, stage, and inspector shares one exact \`52px\` height.
2. **Pure tonal steps.** Separate outer tray (\`--bg\`), panels (\`--panel-bg\`), inset wells (\`--input-well\`), and cards (\`--surface\`) purely with luminance.
3. **Zero static grain.** Crisp typography beats synthetic paper texture on every OLED and IPS display we tested.

> [!TIP]
> If a screen looks flat, adjust luminance spacing by 3% between \`--bg\` and \`--panel-bg\` before reaching for a shadow.

Related: [[Theme & Contrast Standards]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-14',
        authorId: 'maya',
        note: 'Published post-mortem policy',
        body: ''
      }
    ]
  },
  {
    id: 'local-storage-spec',
    title: 'Local-First Storage Spec',
    folder: 'Engineering',
    icon: 'L',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-16',
    body: `Tempo stores user preferences, checklists, drafts, and private margin notes locally so the interface responds instantly with zero tracking beacons.

## Export schema

Every Wiki export downloads one readable JSON bundle:

\`\`\`json
{
  "schema": "tempo-wiki-vault-v1",
  "exportedAt": "2026-12-20T03:00:00Z",
  "pages": [],
  "notes": {}
}
\`\`\`

## Guardrails

- [x] Always wrap \`localStorage\` calls in \`try / catch\` for private browsing windows
- [x] Offer one-click JSON export and Markdown download per page
- [ ] Add optional encrypted passphrase backup before merging all apps

See [[Compositor & Scroll Performance]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-01',
        authorId: 'daniel',
        note: 'Drafted key naming conventions',
        body: 'Use versioned keys ending in `_v1`.'
      },
      {
        id: 'r2',
        date: '2026-12-16',
        authorId: 'daniel',
        note: 'Documented vault export JSON schema',
        body: ''
      }
    ]
  },
  {
    id: 'compositor-perf',
    title: 'Compositor & Scroll Performance',
    folder: 'Engineering',
    icon: 'C',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-12',
    body: `Smooth scrolling comes from refusing to trigger layout reflow during motion.

## Preferred patterns

- Animate segmented tab gliders with \`translate3d()\` instead of repositioning \`left\`
- Reserve \`scrollbar-gutter: stable\` on every scrollable pane so content never jumps sideways
- Throttle scroll-spy updates through \`requestAnimationFrame\`

> [!NOTE]
> Even a subtle \`width\` transition over long prose columns forces every paragraph to re-wrap 60 times a second.

Pair with [[Zero-Noise Surface Policy]] and [[Local-First Storage Spec]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-12',
        authorId: 'daniel',
        note: 'Captured scroll-gutter & rAF rules',
        body: ''
      }
    ]
  },
  {
    id: 'hosting-events',
    title: 'Hosting Physical & Hybrid Events',
    folder: 'Events & Ops',
    icon: 'E',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-19',
    body: `Great community salons respect everyone's time, bandwidth, and privacy.

## Pre-event checklist

- [x] Publish exact venue address, nearest transit stop, and accessibility tags
- [ ] Include venue local time alongside viewer timezone conversion
- [ ] Enable anonymous Q&A and opt-out attendee visibility per [[Privacy & Compact Cards]]
- [ ] Test pre-join room defaults (mic **OFF**, camera **OFF**)

## After the event

Write a short summary note and link back to [[Welcome to Tempo Handbook]] or any policy updates decided in the room.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'nina',
        note: 'Unified hybrid greenroom checklist',
        body: ''
      }
    ]
  },
  {
    id: 'writing-docs',
    title: 'Writing Clear Documentation',
    folder: 'Start Here',
    icon: 'W',
    authorId: 'maya',
    status: 'draft',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-19',
    body: `Write for a tired colleague arriving at midnight with a concrete question.

## Practical habits

- Lead with the answer or checklist before history
- Keep headings scannable so the right-hand Outline tells the whole story
- Link related docs naturally using \`[[double brackets]]\` — try linking [[Theme & Contrast Standards]] or [[Local-First Storage Spec]]

When mentioning another page by exact title without brackets, open the **Links** tab to convert it in one click.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'maya',
        note: 'Initial style draft',
        body: ''
      }
    ]
  },
  {
    id: 'audio-licensing',
    title: 'Audio Licensing Notes',
    folder: 'Events & Ops',
    icon: 'A',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-05',
    body: `All music streamed inside the Tempo audio dock uses verified Creative Commons vocal recordings hosted on the Internet Archive.

## Current rotation

- *Forgive Me* — Eva & Manu
- *Forever Blue* — Fabrizio Paterlini & March Rosetta
- *Pop* — Pisu

Keep this page updated whenever rotating tracks so attribution remains clean and transparent.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-05',
        authorId: 'nina',
        note: 'Documented CC rotation credits',
        body: ''
      }
    ]
  }
]

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const HAS_WIKI_LINK_RE = /\[\[[^\]]+\]\]/
const HTML_ESCAPE_RE = /[&<>"']/g
const NON_ALNUM_RE = /[^a-z0-9]+/g
const EDGE_DASH_RE = /^-|-$/g
const CODE_FENCE_RE = /```[\s\S]*?```/g
const MD_STRIP_RE = /[#>*_`|[\]-]/g
const SNIPPET_STRIP_RE = /[#>*_`]/g
const WHITESPACE_RE = /\s+/
const LINE_SPLIT_RE = /\r?\n/
const TASK_LINE_RE = /^\s*- \[(x| )\] /i
const TASK_CHECK_RE = /\[(x| )\]/i
const CALLOUT_RE =
  /^\s*\[!(NOTE|TIP|WARNING)\]\s*(?:<br\s*\/?>|\n)?/i
const LANG_CLASS_RE = /language-([a-z0-9]+)/i
const WIKI_SUGGEST_RE = /\[\[([^\]\n]*)$/
const NEWLINE_END_RE = /\n$/

const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const scriptCache: Record<string, Promise<void>> = {}
let navBound = false

function escapeHtml(s: string | null | undefined): string {
  return String(s ?? '').replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ENTITY_MAP[ch] ?? ch
  )
}

function loadScriptOnce(src: string): Promise<void> {
  if (scriptCache[src]) {
    return scriptCache[src]
  }
  scriptCache[src] = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`
    )
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('script')), {
        once: true
      })
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => {
      s.dataset.loaded = 'true'
      resolve()
    }
    s.onerror = () => reject(new Error('script'))
    document.head.appendChild(s)
  })
  return scriptCache[src]
}

function slugify(s: string | null | undefined): string {
  return (
    String(s ?? '')
      .toLowerCase()
      .replace(NON_ALNUM_RE, '-')
      .replace(EDGE_DASH_RE, '') || `page-${Date.now()}`
  )
}

function todayIso(): string {
  return '2026-12-20'
}

function wordCount(md: string): number {
  const clean = String(md || '')
    .replace(CODE_FENCE_RE, ' ')
    .replace(MD_STRIP_RE, ' ')
  return clean.trim().split(WHITESPACE_RE).filter(Boolean).length
}

function extractWikiLinks(md: string): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  WIKI_LINK_RE.lastIndex = 0
  let m = WIKI_LINK_RE.exec(String(md || ''))
  while (m !== null) {
    const target = m[1].trim()
    const key = target.toLowerCase()
    if (target && !seen.has(key)) {
      seen.add(key)
      out.push(target)
    }
    m = WIKI_LINK_RE.exec(String(md || ''))
  }
  return out
}

function simpleMdFallback(md: string): string {
  const lines = String(md || '').split(LINE_SPLIT_RE)
  const out: string[] = []
  let inCode = false
  for (const line of lines) {
    if (line.startsWith('```')) {
      inCode = !inCode
      out.push(inCode ? '<pre><code>' : '</code></pre>')
      continue
    }
    if (inCode) {
      out.push(`${escapeHtml(line)}\n`)
      continue
    }
    if (line.startsWith('### ')) {
      out.push(`<h3>${escapeHtml(line.slice(4))}</h3>`)
    } else if (line.startsWith('## ')) {
      out.push(`<h2>${escapeHtml(line.slice(3))}</h2>`)
    } else if (line.startsWith('# ')) {
      out.push(`<h1>${escapeHtml(line.slice(2))}</h1>`)
    } else if (TASK_LINE_RE.test(line)) {
      const chk = line.includes('[x]') || line.includes('[X]')
      const idx = line.indexOf('] ')
      const rest = idx >= 0 ? line.slice(idx + 2) : line
      out.push(
        `<ul><li><input type="checkbox"${chk ? ' checked' : ''}/> ${escapeHtml(rest)}</li></ul>`
      )
    } else if (line.startsWith('- ')) {
      out.push(`<ul><li>${escapeHtml(line.slice(2))}</li></ul>`)
    } else if (line.startsWith('> ')) {
      out.push(`<blockquote>${escapeHtml(line.slice(2))}</blockquote>`)
    } else if (line.trim()) {
      out.push(`<p>${escapeHtml(line)}</p>`)
    }
  }
  return out.join('')
}

function simpleLineDiff(aText: string, bText: string): DiffPart[] {
  const a = String(aText || '').split(LINE_SPLIT_RE)
  const b = String(bText || '').split(LINE_SPLIT_RE)
  const parts: DiffPart[] = []
  const max = Math.max(a.length, b.length)
  for (let i = 0; i < max; i += 1) {
    if (a[i] === b[i]) {
      parts.push({ value: `${a[i] ?? ''}\n` })
    } else {
      if (i < a.length) {
        parts.push({ removed: true, value: `${a[i]}\n` })
      }
      if (i < b.length) {
        parts.push({ added: true, value: `${b[i]}\n` })
      }
    }
  }
  return parts
}

function hydrateSeedPages(): WikiPage[] {
  return SEED_PAGES.map((p) => ({
    ...p,
    revisions: p.revisions.map((r, idx, arr) => ({
      ...r,
      body: idx === arr.length - 1 && !r.body ? p.body : r.body
    }))
  }))
}

function readSavedVault(): Partial<VaultPayload> | null {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (raw && typeof raw === 'object') {
      return raw as Partial<VaultPayload>
    }
  } catch {
    return null
  }
  return null
}

function saveVault(ctx: WikiCtx): void {
  try {
    const payload: VaultPayload = {
      schema: 'tempo-wiki-vault-v1',
      pages: ctx.state.pages,
      notes: ctx.state.privateNotes,
      feedback: ctx.state.feedbackMap
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // WHY: Private browsing or storage quotas may reject writes without blocking local reading.
  }
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function cleanupIfDetached(ctx: WikiCtx): boolean {
  if (document.body.contains(ctx.root)) {
    return false
  }
  if (ctx.state.dirtyTimer) {
    clearTimeout(ctx.state.dirtyTimer)
    ctx.state.dirtyTimer = null
  }
  if (ctx.state.scrollRaf !== null) {
    cancelAnimationFrame(ctx.state.scrollRaf)
    ctx.state.scrollRaf = null
  }
  if (ctx.state.d3Sim) {
    try {
      ctx.state.d3Sim.stop()
    } catch {
      // WHY: D3 may throw if the simulation was already torn down during navigation.
    }
    ctx.state.d3Sim = null
  }
  ctx.ro?.disconnect()
  ctx.ac.abort()
  return true
}

function activePage(ctx: WikiCtx): WikiPage {
  return (
    ctx.state.pages.find((p) => p.id === ctx.state.activePageId) ||
    ctx.state.pages[0]
  )
}

function findPageByTitle(ctx: WikiCtx, title: string): WikiPage | null {
  const q = String(title || '').trim().toLowerCase()
  return (
    ctx.state.pages.find((p) => p.title.toLowerCase() === q) || null
  )
}

function statusLabel(status: WikiPage['status']): string {
  if (status === 'verified') {
    return 'Verified'
  }
  if (status === 'stale') {
    return 'Needs review'
  }
  return 'Draft'
}

function autoLinkMention(body: string, title: string): string {
  const needle = title.toLowerCase()
  const lower = body.toLowerCase()
  let searchFrom = 0
  while (searchFrom <= lower.length - needle.length) {
    const idx = lower.indexOf(needle, searchFrom)
    if (idx === -1) {
      return body
    }
    const before = body.slice(Math.max(0, idx - 2), idx)
    const after = body.slice(idx + title.length, idx + title.length + 2)
    if (before !== '[[' && after !== ']]') {
      return `${body.slice(0, idx)}[[${title}]]${body.slice(idx + title.length)}`
    }
    searchFrom = idx + title.length
  }
  return body
}

function applyTypePref(
  ctx: WikiCtx,
  key: TypePrefKey,
  value: string
): void {
  const attr =
    key === 'font'
      ? 'readerFont'
      : key === 'size'
        ? 'readerSize'
        : 'readerWidth'
  ctx.root.dataset[attr] = value
  const sel =
    key === 'font'
      ? '[data-set-font]'
      : key === 'size'
        ? '[data-set-size]'
        : '[data-set-width]'
  const prop =
    key === 'font'
      ? 'setFont'
      : key === 'size'
        ? 'setSize'
        : 'setWidth'
  ctx.root.querySelectorAll<HTMLElement>(sel).forEach((b) => {
    if (b.dataset[prop] === value) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  try {
    localStorage.setItem(`tempo_wiki_${key}_v1`, value)
  } catch {
    // WHY: Private browsing or storage quotas may reject preference writes.
  }
}

function ensureMarkdownStack(ctx: WikiCtx): Promise<void> {
  if (ctx.state.mdReady) {
    return Promise.resolve()
  }
  return Promise.all([loadScriptOnce(MARKED_JS), loadScriptOnce(PURIFY_JS)])
    .then(() => {
      const g = window as unknown as WikiGlobals
      const parseFn = g.marked?.parse
        ? (md: string, opts?: Record<string, unknown>) =>
            g.marked?.parse?.(md, opts) ?? ''
        : g.marked?.marked?.parse
          ? (md: string, opts?: Record<string, unknown>) =>
              g.marked?.marked?.parse(md, opts) ?? ''
          : null
      ctx.state.markedLib = parseFn
      ctx.state.purifyLib = g.DOMPurify ?? null
      ctx.state.mdReady = Boolean(parseFn && ctx.state.purifyLib)
    })
    .catch(() => {
      ctx.state.mdReady = false
    })
}

function toggleTaskInPage(
  ctx: WikiCtx,
  taskIndex: number,
  checked: boolean
): void {
  const p = activePage(ctx)
  let seen = 0
  const lines = p.body.split(LINE_SPLIT_RE)
  let inCode = false
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].startsWith('```')) {
      inCode = !inCode
      continue
    }
    if (inCode) {
      continue
    }
    if (TASK_LINE_RE.test(lines[i])) {
      if (seen === taskIndex) {
        lines[i] = lines[i].replace(TASK_CHECK_RE, checked ? '[x]' : '[ ]')
        break
      }
      seen += 1
    }
  }
  p.body = lines.join('\n')
  if (p.revisions.length) {
    p.revisions[p.revisions.length - 1].body = p.body
  }
  saveVault(ctx)
  toast(checked ? 'Checklist item completed' : 'Checklist item reopened')
}

function enhanceCallouts(container: HTMLElement): void {
  container.querySelectorAll('blockquote').forEach((bq) => {
    const firstP = bq.querySelector('p')
    if (!firstP) {
      return
    }
    const m = firstP.innerHTML.match(CALLOUT_RE)
    if (!m) {
      return
    }
    const kind = m[1].toLowerCase()
    firstP.innerHTML = firstP.innerHTML.slice(m[0].length).trim()
    const box = document.createElement('div')
    box.className = `callout is-${kind}`
    box.innerHTML = `<div class="co-head">${m[1]}</div>`
    while (bq.firstChild) {
      box.appendChild(bq.firstChild)
    }
    bq.replaceWith(box)
  })
}

function enhanceCheckboxes(
  ctx: WikiCtx,
  container: HTMLElement,
  interactiveTasks: boolean
): void {
  let taskIdx = 0
  container
    .querySelectorAll<HTMLInputElement>('li input[type="checkbox"]')
    .forEach((chk) => {
      const li = chk.closest('li')
      if (!li) {
        return
      }
      const idx = taskIdx
      taskIdx += 1
      chk.disabled = !interactiveTasks
      li.classList.add('task-item')
      if (chk.checked) {
        li.classList.add('is-checked')
      }
      const nodes: ChildNode[] = []
      li.childNodes.forEach((n) => {
        if (n !== chk) {
          nodes.push(n)
        }
      })
      const span = document.createElement('span')
      nodes.forEach((n) => span.appendChild(n))
      li.appendChild(span)
      if (interactiveTasks) {
        chk.addEventListener(
          'change',
          () => {
            li.classList.toggle('is-checked', chk.checked)
            toggleTaskInPage(ctx, idx, chk.checked)
          },
          { signal: ctx.ac.signal }
        )
      }
    })
}

function enhanceCodeBlocks(ctx: WikiCtx, container: HTMLElement): void {
  container.querySelectorAll('pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-block-wrap')) {
      return
    }
    const code = pre.querySelector('code')
    const langMatch = code?.className.match(LANG_CLASS_RE)
    const wrap = document.createElement('div')
    wrap.className = 'code-block-wrap'
    const bar = document.createElement('div')
    bar.className = 'cb-top'
    bar.innerHTML = `<span>${escapeHtml(langMatch ? langMatch[1] : 'code')}</span><button type="button">Copy</button>`
    const btn = bar.querySelector('button')
    if (btn) {
      btn.addEventListener(
        'click',
        async () => {
          try {
            await navigator.clipboard.writeText(pre.textContent || '')
          } catch {
            // WHY: Clipboard writes fail in restricted iframes or unfocused tabs.
          }
          btn.textContent = 'Copied'
          setTimeout(() => {
            btn.textContent = 'Copy'
          }, 1300)
        },
        { signal: ctx.ac.signal }
      )
    }
    pre.replaceWith(wrap)
    wrap.appendChild(bar)
    wrap.appendChild(pre)
  })
}

function enhanceWikiLinks(ctx: WikiCtx, container: HTMLElement): void {
  const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let cur = walk.nextNode()
  while (cur) {
    if (
      cur instanceof Text &&
      cur.parentElement &&
      !cur.parentElement.closest('code, pre, a') &&
      cur.nodeValue &&
      HAS_WIKI_LINK_RE.test(cur.nodeValue)
    ) {
      textNodes.push(cur)
    }
    cur = walk.nextNode()
  }
  for (const tn of textNodes) {
    const val = tn.nodeValue || ''
    const frag = document.createDocumentFragment()
    let last = 0
    WIKI_LINK_RE.lastIndex = 0
    let m = WIKI_LINK_RE.exec(val)
    while (m !== null) {
      if (m.index > last) {
        frag.appendChild(document.createTextNode(val.slice(last, m.index)))
      }
      const title = m[1].trim()
      const target = findPageByTitle(ctx, title)
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = `wiki-link${target ? '' : ' is-missing'}`
      btn.textContent = target ? target.title : `${title} +`
      btn.dataset.wikiTarget = title
      frag.appendChild(btn)
      last = WIKI_LINK_RE.lastIndex
      m = WIKI_LINK_RE.exec(val)
    }
    if (last < val.length) {
      frag.appendChild(document.createTextNode(val.slice(last)))
    }
    tn.replaceWith(frag)
  }
}

function renderMarkdownInto(
  ctx: WikiCtx,
  container: HTMLElement | null,
  markdown: string,
  interactiveTasks: boolean
): void {
  if (!container) {
    return
  }
  const html =
    ctx.state.mdReady && ctx.state.markedLib && ctx.state.purifyLib
      ? ctx.state.purifyLib.sanitize(
          ctx.state.markedLib(String(markdown || ''), {
            gfm: true,
            breaks: false
          }),
          { USE_PROFILES: { html: true } }
        )
      : simpleMdFallback(markdown)

  container.innerHTML = html
  enhanceCallouts(container)
  enhanceCheckboxes(ctx, container, interactiveTasks)
  enhanceCodeBlocks(ctx, container)
  enhanceWikiLinks(ctx, container)

  container.querySelectorAll('h2, h3').forEach((h, i) => {
    if (!h.id) {
      h.id = `wk-h-${slugify(h.textContent)}-${i}`
    }
  })
}

function moveModeGlider(ctx: WikiCtx): void {
  const { modeGlider, modeTabsEl } = ctx.els
  if (!modeGlider || !modeTabsEl) {
    return
  }
  const active = modeTabsEl.querySelector<HTMLElement>(
    '.mt-btn[data-active="true"]'
  )
  if (!active || active.offsetWidth === 0) {
    return
  }
  modeGlider.style.width = `${active.offsetWidth}px`
  modeGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function renderTreeBtn(ctx: WikiCtx, p: WikiPage): string {
  const colorVar = FOLDER_VAR[p.folder] || '--accent'
  const flag =
    p.status === 'stale'
      ? '<i class="ti-flag" title="Needs review"></i>'
      : ''
  return `<button type="button" class="tree-item" data-open-page="${escapeHtml(p.id)}" data-active="${p.id === ctx.state.activePageId}"><i class="ti-dot" style="background:var(${colorVar})"></i><span class="ti-label">${escapeHtml(p.title)}</span>${flag}</button>`
}

function renderTree(ctx: WikiCtx): void {
  const { treeList, treeCount } = ctx.els
  if (!treeList) {
    return
  }
  const q = ctx.state.treeQuery.trim().toLowerCase()
  if (treeCount) {
    treeCount.textContent = String(ctx.state.pages.length)
  }

  const pinned = ctx.state.pages.filter(
    (p) => p.pinned && (!q || p.title.toLowerCase().includes(q))
  )
  let html = ''

  if (pinned.length && !q) {
    html += `<div class="tree-folder"><button type="button" class="tf-head" aria-expanded="true"><span>Pinned</span></button><div class="tf-items">${pinned.map((p) => renderTreeBtn(ctx, p)).join('')}</div></div>`
  }

  for (const folder of FOLDERS) {
    const items = ctx.state.pages.filter(
      (p) =>
        p.folder === folder &&
        (!q ||
          p.title.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q))
    )
    if (!items.length) {
      continue
    }
    const expanded = q ? true : !ctx.state.collapsedFolders.has(folder)
    html += `<div class="tree-folder"><button type="button" class="tf-head" data-toggle-folder="${escapeHtml(folder)}" aria-expanded="${expanded}"><span>${escapeHtml(folder)}</span><span class="tf-chev">▾</span></button><div class="tf-items"${expanded ? '' : ' hidden'}>${items.map((p) => renderTreeBtn(ctx, p)).join('')}</div></div>`
  }

  treeList.innerHTML =
    html || '<p class="empty-note padded">No pages match.</p>'
}

function renderHeaderMeta(ctx: WikiCtx): void {
  const p = activePage(ctx)
  if (ctx.els.bcFolder) {
    ctx.els.bcFolder.textContent = p.folder
  }
  if (ctx.els.bcTitle) {
    ctx.els.bcTitle.textContent = p.title
  }
  if (ctx.els.stageStatusPill) {
    ctx.els.stageStatusPill.dataset.status = p.status
    ctx.els.stageStatusPill.textContent = statusLabel(p.status)
  }
}

function computeBacklinks(
  ctx: WikiCtx,
  targetPage: WikiPage
): { page: WikiPage; snippet: string }[] {
  const targetLower = targetPage.title.toLowerCase()
  const out: { page: WikiPage; snippet: string }[] = []
  for (const other of ctx.state.pages) {
    if (other.id === targetPage.id) {
      continue
    }
    const links = extractWikiLinks(other.body).map((l) => l.toLowerCase())
    if (!links.includes(targetLower)) {
      continue
    }
    const line =
      other.body
        .split(LINE_SPLIT_RE)
        .find((ln) => ln.toLowerCase().includes(`[[${targetLower}]]`)) ||
      other.body.slice(0, 90)
    out.push({
      page: other,
      snippet: line.replace(SNIPPET_STRIP_RE, '').trim().slice(0, 120)
    })
  }
  return out
}

function computeUnlinkedMentions(
  ctx: WikiCtx,
  targetPage: WikiPage
): WikiPage[] {
  if (targetPage.title.length < 5) {
    return []
  }
  const needle = targetPage.title.toLowerCase()
  const out: WikiPage[] = []
  for (const other of ctx.state.pages) {
    if (other.id === targetPage.id) {
      continue
    }
    const lower = other.body.toLowerCase()
    if (lower.includes(needle) && !lower.includes(`[[${needle}]]`)) {
      out.push(other)
    }
  }
  return out
}

function renderOutline(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const headings = Array.from(
    ctx.els.docBody?.querySelectorAll<HTMLElement>('h2, h3') || []
  )
  if (ctx.els.tocList) {
    ctx.els.tocList.innerHTML = headings.length
      ? headings
          .map(
            (h, i) =>
              `<button type="button" class="toc-link ${h.tagName === 'H3' ? 'lvl-3' : ''}" data-scroll-heading="${escapeHtml(h.id)}"${i === 0 ? ' data-active="true"' : ''}>${escapeHtml(h.textContent)}</button>`
          )
          .join('')
      : '<p class="empty-note">Add ## headings to build an outline.</p>'
  }
  if (ctx.els.metaCard) {
    const m = MEMBERS[p.authorId] || MEMBERS.nina
    ctx.els.metaCard.innerHTML = `<div class="ctx-label">Details</div><dl class="meta-kv"><dt>Status</dt><dd>${escapeHtml(statusLabel(p.status))}</dd><dt>Maintainer</dt><dd><button type="button" class="meta-member-btn" data-open-member="${escapeHtml(m.id)}">${escapeHtml(m.name)}</button></dd><dt>Updated</dt><dd>${escapeHtml(p.updatedAt)}</dd><dt>Words</dt><dd>${wordCount(p.body)}</dd></dl>`
  }
}

function renderLinksPanel(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const backlinks = computeBacklinks(ctx, p)
  const outgoing = extractWikiLinks(p.body)
  const unlinked = computeUnlinkedMentions(ctx, p)

  if (ctx.els.linksCountBadge) {
    ctx.els.linksCountBadge.textContent = String(
      backlinks.length + outgoing.length
    )
  }
  if (!ctx.els.ctxPanelLinks) {
    return
  }

  const backHtml = backlinks.length
    ? backlinks
        .map(
          (b) =>
            `<button type="button" class="link-item" data-open-page="${escapeHtml(b.page.id)}"><strong>${escapeHtml(b.page.title)}</strong><span>${escapeHtml(b.snippet)}</span></button>`
        )
        .join('')
    : '<p class="empty-note">No pages link here yet.</p>'

  const outHtml = outgoing.length
    ? outgoing
        .map((t) => {
          const target = findPageByTitle(ctx, t)
          return `<button type="button" class="link-item" data-wiki-target="${escapeHtml(t)}"><strong>${escapeHtml(target ? target.title : t)}</strong><span>${escapeHtml(target ? target.folder : 'Missing — click to create')}</span></button>`
        })
        .join('')
    : '<p class="empty-note">Type [[ in Edit mode to connect pages.</p>'

  const unHtml = unlinked.length
    ? unlinked
        .map(
          (o) =>
            `<div class="mention-row"><span>${escapeHtml(o.title)}</span><button type="button" class="mini-pill-btn" data-autolink-from="${escapeHtml(o.id)}">Link it</button></div>`
        )
        .join('')
    : '<p class="empty-note">No unlinked mentions found.</p>'

  ctx.els.ctxPanelLinks.innerHTML = `<div class="ctx-card"><div class="ctx-label">Backlinks (${backlinks.length})</div>${backHtml}</div><div class="ctx-card"><div class="ctx-label">Outgoing (${outgoing.length})</div>${outHtml}</div><div class="ctx-card"><div class="ctx-label">Unlinked mentions (${unlinked.length})</div>${unHtml}</div>`
}

function renderPrivateNotes(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const list = ctx.state.privateNotes[p.id] || []
  if (!ctx.els.privateNotesList) {
    return
  }
  ctx.els.privateNotesList.innerHTML = list.length
    ? list
        .map(
          (n, i) =>
            `<div class="pn-card"><p>${escapeHtml(n.text)}</p><time>${escapeHtml(n.at)}</time><button type="button" data-del-note="${i}" aria-label="Delete note">×</button></div>`
        )
        .join('')
    : '<p class="empty-note">No private notes on this page.</p>'
}

function renderReadView(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const author = MEMBERS[p.authorId] || MEMBERS.nina
  const wc = wordCount(p.body)
  const readMin = Math.max(1, Math.ceil(wc / 190))

  renderHeaderMeta(ctx)
  if (ctx.els.staleBanner) {
    ctx.els.staleBanner.hidden = p.status !== 'stale'
  }
  if (ctx.els.docBanner && ctx.els.docBannerImg) {
    ctx.els.docBanner.hidden = !p.banner
    if (p.banner) {
      ctx.els.docBannerImg.src = p.banner
      ctx.els.docBannerImg.alt = p.title
    }
  }
  if (ctx.els.docIcon) {
    ctx.els.docIcon.textContent = p.icon || p.title.charAt(0).toUpperCase()
  }
  if (ctx.els.docFolderTag) {
    ctx.els.docFolderTag.textContent = p.folder
  }
  if (ctx.els.docPinBtn) {
    ctx.els.docPinBtn.setAttribute('aria-pressed', String(Boolean(p.pinned)))
    ctx.els.docPinBtn.textContent = p.pinned ? 'Pinned' : 'Pin'
  }
  if (ctx.els.docTitle) {
    ctx.els.docTitle.textContent = p.title
  }
  if (ctx.els.docMetaRow) {
    const revWord = p.revisions.length === 1 ? 'revision' : 'revisions'
    ctx.els.docMetaRow.innerHTML = `<button type="button" class="member-pill" data-open-member="${escapeHtml(author.id)}"><img src="${escapeHtml(author.avatar)}" alt="" class="avatar xs${author.illus ? ' is-illus' : ''}"/><span>${escapeHtml(author.name)}</span></button><span>Updated ${escapeHtml(p.updatedAt)}</span><span>·</span><span>${wc} words (${readMin} min read)</span><span>·</span><span>${p.revisions.length} ${revWord}</span>`
  }

  renderMarkdownInto(ctx, ctx.els.docBody, p.body, true)

  const fb = ctx.state.feedbackMap[p.id] || ''
  if (ctx.els.fbHelpfulBtn) {
    ctx.els.fbHelpfulBtn.setAttribute('aria-pressed', String(fb === 'helpful'))
  }
  if (ctx.els.fbStaleBtn) {
    ctx.els.fbStaleBtn.setAttribute('aria-pressed', String(fb === 'stale'))
  }
  if (ctx.els.dfStatus) {
    ctx.els.dfStatus.textContent =
      fb === 'helpful'
        ? 'Marked helpful locally.'
        : fb === 'stale'
          ? 'Flagged for review locally.'
          : 'Local feedback stays respectful and private.'
  }

  const backlinks = computeBacklinks(ctx, p)
  if (ctx.els.docBacklinksFoot) {
    const pageWord = backlinks.length === 1 ? 'page' : 'pages'
    ctx.els.docBacklinksFoot.innerHTML = backlinks.length
      ? `<span class="ctx-label">Referenced by ${backlinks.length} ${pageWord}</span><div class="bf-grid">${backlinks.map((b) => `<button type="button" class="bf-card" data-open-page="${escapeHtml(b.page.id)}"><strong>${escapeHtml(b.page.title)}</strong><span>${escapeHtml(b.snippet)}</span></button>`).join('')}</div>`
      : ''
  }

  const idx = ctx.state.pages.findIndex((x) => x.id === p.id)
  const prev = idx > 0 ? ctx.state.pages[idx - 1] : null
  const next =
    idx < ctx.state.pages.length - 1 ? ctx.state.pages[idx + 1] : null
  if (ctx.els.prevPageBtn && ctx.els.prevPageTitle) {
    ctx.els.prevPageBtn.disabled = !prev
    ctx.els.prevPageTitle.textContent = prev ? prev.title : 'Start'
    ctx.els.prevPageBtn.dataset.jumpId = prev ? prev.id : ''
  }
  if (ctx.els.nextPageBtn && ctx.els.nextPageTitle) {
    ctx.els.nextPageBtn.disabled = !next
    ctx.els.nextPageTitle.textContent = next ? next.title : 'End'
    ctx.els.nextPageBtn.dataset.jumpId = next ? next.id : ''
  }

  renderOutline(ctx)
  renderLinksPanel(ctx)
  renderPrivateNotes(ctx)
  if (ctx.els.ctxVerifyBtn) {
    ctx.els.ctxVerifyBtn.textContent =
      p.status === 'verified' ? 'Verified · Re-confirm' : 'Mark verified today'
  }
  if (ctx.els.ctxDeleteBtn) {
    ctx.els.ctxDeleteBtn.hidden = !p.isCustom
  }
}

function updateEditorStats(ctx: WikiCtx): void {
  const wc = wordCount(ctx.els.edTextarea?.value || '')
  if (ctx.els.edStats) {
    ctx.els.edStats.textContent = `${wc} words · ${Math.max(1, Math.ceil(wc / 190))} min read`
  }
}

function syncEditorFromPage(ctx: WikiCtx): void {
  const p = activePage(ctx)
  if (ctx.els.edTitleInput) {
    ctx.els.edTitleInput.value = p.title
  }
  if (ctx.els.edTextarea) {
    ctx.els.edTextarea.value = p.body
  }
  if (ctx.els.edPrevTitle) {
    ctx.els.edPrevTitle.textContent = p.title
  }
  renderMarkdownInto(ctx, ctx.els.edPreviewBody, p.body, false)
  updateEditorStats(ctx)
  if (ctx.els.edSaveState) {
    ctx.els.edSaveState.textContent = 'Synced locally'
  }
}

function checkWikiAutocomplete(ctx: WikiCtx): void {
  const { edTextarea, wikiSuggest } = ctx.els
  if (!edTextarea || !wikiSuggest) {
    return
  }
  const before = edTextarea.value.slice(0, edTextarea.selectionStart)
  const match = before.match(WIKI_SUGGEST_RE)
  if (!match) {
    wikiSuggest.hidden = true
    return
  }
  const q = match[1].toLowerCase()
  const matches = ctx.state.pages
    .filter((p) => p.title.toLowerCase().includes(q))
    .slice(0, 6)
  if (!matches.length) {
    wikiSuggest.hidden = true
    return
  }
  wikiSuggest.hidden = false
  wikiSuggest.innerHTML = matches
    .map(
      (m) =>
        `<button type="button" data-insert-wiki="${escapeHtml(m.title)}"><span>${escapeHtml(m.title)}</span><span>${escapeHtml(m.folder)}</span></button>`
    )
    .join('')
}

function onEditorInput(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const nextTitle = (ctx.els.edTitleInput?.value || '').trim() || p.title
  const nextBody = ctx.els.edTextarea?.value || ''
  if (ctx.els.edPrevTitle) {
    ctx.els.edPrevTitle.textContent = nextTitle
  }
  renderMarkdownInto(ctx, ctx.els.edPreviewBody, nextBody, false)
  updateEditorStats(ctx)
  checkWikiAutocomplete(ctx)
  if (ctx.els.edSaveState) {
    ctx.els.edSaveState.textContent = 'Saving…'
  }
  if (ctx.state.dirtyTimer) {
    clearTimeout(ctx.state.dirtyTimer)
  }
  ctx.state.dirtyTimer = setTimeout(() => {
    if (cleanupIfDetached(ctx)) {
      return
    }
    p.title = nextTitle
    p.body = nextBody
    p.updatedAt = todayIso()
    saveVault(ctx)
    renderHeaderMeta(ctx)
    renderTree(ctx)
    renderLinksPanel(ctx)
    if (ctx.els.edSaveState) {
      ctx.els.edSaveState.textContent = 'Autosaved locally'
    }
  }, 320)
}

function insertTextAtCursor(
  ctx: WikiCtx,
  insert: string,
  replaceChars = 0
): void {
  const edTextarea = ctx.els.edTextarea
  if (!edTextarea) {
    return
  }
  const start = edTextarea.selectionStart - replaceChars
  const end = edTextarea.selectionEnd
  const val = edTextarea.value
  edTextarea.value = `${val.slice(0, start)}${insert}${val.slice(end)}`
  edTextarea.selectionStart = start + insert.length
  edTextarea.selectionEnd = start + insert.length
  edTextarea.focus()
  onEditorInput(ctx)
}

function paintDiff(ctx: WikiCtx, revs: WikiRevision[]): void {
  const {
    diffFromSelect,
    diffToSelect,
    diffRevMeta,
    diffStatAdd,
    diffStatDel,
    diffOutput
  } = ctx.els
  if (!diffFromSelect || !diffToSelect || !diffOutput) {
    return
  }
  const fi = Math.max(
    0,
    Math.min(revs.length - 1, Number(diffFromSelect.value) || 0)
  )
  const ti = Math.max(
    0,
    Math.min(revs.length - 1, Number(diffToSelect.value) || 0)
  )
  const fromRev = revs[fi]
  const toRev = revs[ti]
  const author = MEMBERS[toRev.authorId] || MEMBERS.nina
  if (diffRevMeta) {
    diffRevMeta.innerHTML = `<span><strong>v${ti + 1}</strong> · ${escapeHtml(toRev.note)} by ${escapeHtml(author.name)} (${escapeHtml(toRev.date)})</span><code>v${fi + 1} → v${ti + 1}</code>`
  }
  const g = window as unknown as WikiGlobals
  const diffParts = g.Diff?.diffLines
    ? g.Diff.diffLines(fromRev.body, toRev.body)
    : simpleLineDiff(fromRev.body, toRev.body)

  let adds = 0
  let dels = 0
  const rows: DiffRow[] = []
  let lnA = 1
  let lnB = 1

  for (const part of diffParts) {
    if (part.value === '') {
      continue
    }
    const lines = part.value.replace(NEWLINE_END_RE, '').split('\n')
    for (const line of lines) {
      if (part.added) {
        adds += 1
        rows.push({ kind: 'add', a: '', b: lnB, txt: line })
        lnB += 1
      } else if (part.removed) {
        dels += 1
        rows.push({ kind: 'del', a: lnA, b: '', txt: line })
        lnA += 1
      } else {
        rows.push({ kind: 'ctx', a: lnA, b: lnB, txt: line })
        lnA += 1
        lnB += 1
      }
    }
  }

  if (diffStatAdd) {
    diffStatAdd.textContent = `+${adds}`
  }
  if (diffStatDel) {
    diffStatDel.textContent = `−${dels}`
  }

  if (ctx.state.diffMode === 'unified') {
    const bodyHtml = rows
      .map((r) => {
        const sign = r.kind === 'add' ? '+' : r.kind === 'del' ? '−' : ''
        return `<tr class="is-${r.kind}"><td class="ln">${r.a}</td><td class="ln">${r.b}</td><td class="sg">${sign}</td><td>${escapeHtml(r.txt)}</td></tr>`
      })
      .join('')
    diffOutput.innerHTML = `<table class="diff-table"><tbody>${bodyHtml}</tbody></table>`
  } else {
    const leftHtml = rows
      .map((r) =>
        r.kind === 'add'
          ? '<div class="ds-line is-empty"></div>'
          : `<div class="ds-line${r.kind === 'del' ? ' is-del' : ''}">${escapeHtml(r.txt)}</div>`
      )
      .join('')
    const rightHtml = rows
      .map((r) =>
        r.kind === 'del'
          ? '<div class="ds-line is-empty"></div>'
          : `<div class="ds-line${r.kind === 'add' ? ' is-add' : ''}">${escapeHtml(r.txt)}</div>`
      )
      .join('')
    diffOutput.innerHTML = `<div class="diff-side-grid"><div class="ds-col"><div class="ds-head">From v${fi + 1} (${escapeHtml(fromRev.date)})</div>${leftHtml}</div><div class="ds-col"><div class="ds-head">To v${ti + 1} (${escapeHtml(toRev.date)})</div>${rightHtml}</div></div>`
  }
}

function renderDiffView(ctx: WikiCtx, preserveSelection: boolean): void {
  const p = activePage(ctx)
  const revs = p.revisions
  const { diffFromSelect, diffToSelect, diffOutput } = ctx.els
  if (!diffFromSelect || !diffToSelect || !diffOutput) {
    return
  }

  const samePage =
    preserveSelection &&
    diffFromSelect.dataset.pageId === p.id &&
    diffFromSelect.options.length === revs.length
  const prevFrom = samePage
    ? Number(diffFromSelect.value)
    : Math.max(0, revs.length - 2)
  const prevTo = samePage
    ? Number(diffToSelect.value)
    : Math.max(0, revs.length - 1)

  const optionsHtml = revs
    .map(
      (r, i) =>
        `<option value="${i}">v${i + 1} · ${escapeHtml(r.date)} — ${escapeHtml(r.note.slice(0, 26))}</option>`
    )
    .join('')
  diffFromSelect.innerHTML = optionsHtml
  diffToSelect.innerHTML = optionsHtml
  diffFromSelect.dataset.pageId = p.id
  diffFromSelect.value = String(
    Math.max(0, Math.min(revs.length - 1, prevFrom))
  )
  diffToSelect.value = String(
    Math.max(0, Math.min(revs.length - 1, prevTo))
  )

  loadScriptOnce(DIFF_JS)
    .catch(() => {
      // WHY: Falls back cleanly to simpleLineDiff when the jsdiff CDN is unreachable.
    })
    .finally(() => {
      if (!cleanupIfDetached(ctx)) {
        paintDiff(ctx, revs)
      }
    })
}

function colorForFolder(cs: CSSStyleDeclaration, folder: string): string {
  return (
    cs.getPropertyValue(FOLDER_VAR[folder] || '--accent').trim() || '#4ce0c6'
  )
}

function graphNodeHudHtml(d: GraphNode): string {
  return `<strong>${escapeHtml(d.title)}</strong><span>${escapeHtml(d.folder)} · ${d.deg} connections</span><button type="button" class="mini-pill-btn" data-graph-open="${escapeHtml(d.id)}">Open page</button>`
}

function buildD3Graph(
  ctx: WikiCtx,
  d3: D3Like,
  nodes: GraphNode[],
  links: GraphLink[]
): void {
  const { graphSvg, graphStage, graphHud, graphFallback } = ctx.els
  if (!graphSvg || !graphStage) {
    return
  }
  if (graphFallback) {
    graphFallback.hidden = true
  }
  const cs = getComputedStyle(ctx.root)
  const w = graphStage.clientWidth || 720
  const h = graphStage.clientHeight || 460

  const svg = d3.select(graphSvg)
  svg.selectAll('*').remove()
  const g = svg.append('g')

  svg.call(
    d3
      .zoom()
      .scaleExtent([0.45, 2.5])
      .on('zoom', (ev) => g.attr('transform', ev.transform))
  )

  const linkEl = g
    .append('g')
    .selectAll('line')
    .data(links)
    .enter()
    .append('line')
    .attr('class', 'g-link')
    .attr('stroke-width', 1.3)

  const sim = d3.forceSimulation(nodes)

  const nodeEl = g
    .append('g')
    .selectAll('g')
    .data(nodes)
    .enter()
    .append('g')
    .attr('class', (d: GraphNode) =>
      `g-node${d.id === ctx.state.activePageId ? ' is-current' : ''}`
    )
    .call(
      d3
        .drag()
        .on('start', (ev, d) => {
          if (!ev.active) {
            sim.alphaTarget(0.3).restart()
          }
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (ev, d) => {
          d.fx = ev.x
          d.fy = ev.y
        })
        .on('end', (ev, d) => {
          if (!ev.active) {
            sim.alphaTarget(0)
          }
          d.fx = null
          d.fy = null
        })
    )

  nodeEl
    .append('circle')
    .attr('r', (d: GraphNode) => 7 + Math.min(11, d.deg * 2.2))
    .attr('fill', (d: GraphNode) => colorForFolder(cs, d.folder))

  nodeEl
    .append('text')
    .attr('dx', (d: GraphNode) => 11 + Math.min(10, d.deg * 2))
    .attr('dy', 4)
    .text((d: GraphNode) =>
      d.title.length > 26 ? `${d.title.slice(0, 25)}…` : d.title
    )

  nodeEl
    .on('mouseenter', (_ev, d: GraphNode) => {
      const adj = new Set<string>([d.id])
      for (const l of links) {
        const s = typeof l.source === 'object' ? l.source.id : l.source
        const t = typeof l.target === 'object' ? l.target.id : l.target
        if (s === d.id) {
          adj.add(t)
        }
        if (t === d.id) {
          adj.add(s)
        }
      }
      nodeEl.classed('is-dim', (n: GraphNode) => !adj.has(n.id))
      linkEl
        .classed('is-hi', (l: GraphLink) => {
          const s = typeof l.source === 'object' ? l.source.id : l.source
          const t = typeof l.target === 'object' ? l.target.id : l.target
          return s === d.id || t === d.id
        })
        .classed('is-dim', (l: GraphLink) => {
          const s = typeof l.source === 'object' ? l.source.id : l.source
          const t = typeof l.target === 'object' ? l.target.id : l.target
          return !(s === d.id || t === d.id)
        })
      if (graphHud) {
        graphHud.hidden = false
        graphHud.innerHTML = graphNodeHudHtml(d)
      }
    })
    .on('mouseleave', () => {
      nodeEl.classed('is-dim', false)
      linkEl.classed('is-hi', false).classed('is-dim', false)
    })
    .on('click', (_ev, d: GraphNode) => {
      ctx.state.activePageId = d.id
      renderHeaderMeta(ctx)
      renderTree(ctx)
      renderOutline(ctx)
      renderLinksPanel(ctx)
      if (graphHud) {
        graphHud.hidden = false
        graphHud.innerHTML = graphNodeHudHtml(d)
      }
    })
    .on('dblclick', (_ev, d: GraphNode) => openPage(ctx, d.id, 'read'))

  sim
    .force(
      'link',
      d3
        .forceLink(links)
        .id((d) => d.id)
        .distance(108)
    )
    .force('charge', d3.forceManyBody().strength(-320))
    .force('center', d3.forceCenter(w / 2, h / 2))
    .force('collide', d3.forceCollide(30))

  // WHY: Pull disconnected orphan nodes gently toward the frame center so labels do not drift off-screen.
  if (d3.forceX) {
    sim.force('x', d3.forceX(w / 2).strength(0.09))
  }
  if (d3.forceY) {
    sim.force('y', d3.forceY(h / 2).strength(0.11))
  }

  sim.on('tick', () => {
      linkEl
        .attr(
          'x1',
          (d: GraphLink) => (typeof d.source === 'object' ? (d.source.x ?? 0) : 0)
        )
        .attr(
          'y1',
          (d: GraphLink) => (typeof d.source === 'object' ? (d.source.y ?? 0) : 0)
        )
        .attr(
          'x2',
          (d: GraphLink) => (typeof d.target === 'object' ? (d.target.x ?? 0) : 0)
        )
        .attr(
          'y2',
          (d: GraphLink) => (typeof d.target === 'object' ? (d.target.y ?? 0) : 0)
        )
      nodeEl.attr('transform', (d: GraphNode) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

  ctx.state.d3Sim = sim
}

function renderGraph(ctx: WikiCtx): void {
  const { graphSvg, graphStage, graphLegend, graphStat, graphFallback } =
    ctx.els
  if (!graphSvg || !graphStage) {
    return
  }
  if (ctx.state.d3Sim) {
    try {
      ctx.state.d3Sim.stop()
    } catch {
      // WHY: D3 may throw if the previous simulation was already stopped.
    }
    ctx.state.d3Sim = null
  }

  const cs = getComputedStyle(ctx.root)
  if (graphLegend) {
    graphLegend.innerHTML = FOLDERS.map(
      (f) =>
        `<span><i style="background:${colorForFolder(cs, f)}"></i>${escapeHtml(f.split(' ')[0])}</span>`
    ).join('')
  }

  const allLinks: { source: string; target: string }[] = []
  for (const p of ctx.state.pages) {
    for (const t of extractWikiLinks(p.body)) {
      const target = findPageByTitle(ctx, t)
      if (target && target.id !== p.id) {
        allLinks.push({ source: p.id, target: target.id })
      }
    }
  }

  let nodeIds = new Set(ctx.state.pages.map((p) => p.id))
  let scopedLinks = allLinks
  if (ctx.state.graphScope === 'local') {
    nodeIds = new Set([ctx.state.activePageId])
    for (const l of allLinks) {
      if (l.source === ctx.state.activePageId) {
        nodeIds.add(l.target)
      }
      if (l.target === ctx.state.activePageId) {
        nodeIds.add(l.source)
      }
    }
    scopedLinks = allLinks.filter(
      (l) => nodeIds.has(l.source) && nodeIds.has(l.target)
    )
  }

  const degree: Record<string, number> = {}
  for (const p of ctx.state.pages) {
    degree[p.id] = 0
  }
  for (const l of allLinks) {
    degree[l.source] = (degree[l.source] || 0) + 1
    degree[l.target] = (degree[l.target] || 0) + 1
  }
  const orphans = ctx.state.pages.filter((p) => degree[p.id] === 0).length
  if (graphStat) {
    graphStat.textContent = `${nodeIds.size} nodes · ${scopedLinks.length} links${orphans ? ` · ${orphans} unlinked` : ''}`
  }

  loadScriptOnce(D3_JS)
    .then(() => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      const d3 = (window as unknown as WikiGlobals).d3
      if (!d3) {
        throw new Error('d3')
      }
      const nodes: GraphNode[] = ctx.state.pages
        .filter((p) => nodeIds.has(p.id))
        .map((p) => ({
          id: p.id,
          title: p.title,
          folder: p.folder,
          deg: degree[p.id] || 0
        }))
      const links: GraphLink[] = scopedLinks.map((l) => ({ ...l }))
      buildD3Graph(ctx, d3, nodes, links)
    })
    .catch(() => {
      if (graphFallback) {
        graphFallback.hidden = false
        graphFallback.innerHTML =
          '<strong>Graph visualization offline</strong><span>Use the Links companion tab for full backlink navigation.</span>'
      }
    })
}

function closeDrawers(ctx: WikiCtx): void {
  if (ctx.els.treePane) {
    delete ctx.els.treePane.dataset.drawer
  }
  if (ctx.els.contextPane) {
    delete ctx.els.contextPane.dataset.drawer
  }
  if (ctx.els.drawerScrim) {
    ctx.els.drawerScrim.hidden = true
  }
}

function closePopovers(ctx: WikiCtx): void {
  if (ctx.els.typePopover) {
    ctx.els.typePopover.hidden = true
  }
  ctx.els.typeTrigger?.setAttribute('aria-expanded', 'false')
  if (ctx.els.memberCardPop) {
    ctx.els.memberCardPop.hidden = true
  }
}

function switchView(ctx: WikiCtx, view: ViewMode): void {
  ctx.state.view = view
  ctx.root.dataset.view = view
  if (ctx.els.viewRead) {
    ctx.els.viewRead.hidden = view !== 'read'
  }
  if (ctx.els.viewEdit) {
    ctx.els.viewEdit.hidden = view !== 'edit'
  }
  if (ctx.els.viewDiff) {
    ctx.els.viewDiff.hidden = view !== 'diff'
  }
  if (ctx.els.viewGraph) {
    ctx.els.viewGraph.hidden = view !== 'graph'
  }
  ctx.root.querySelectorAll<HTMLElement>('[data-set-view]').forEach((b) => {
    if (b.dataset.setView === view) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  requestAnimationFrame(() => moveModeGlider(ctx))
  if (view === 'read') {
    renderReadView(ctx)
  } else if (view === 'edit') {
    syncEditorFromPage(ctx)
  } else if (view === 'diff') {
    renderDiffView(ctx, false)
  } else {
    renderGraph(ctx)
  }
}

function openPage(
  ctx: WikiCtx,
  id: string,
  targetView?: ViewMode
): void {
  if (!ctx.state.pages.some((p) => p.id === id)) {
    return
  }
  ctx.state.activePageId = id
  closeDrawers(ctx)
  renderTree(ctx)
  if (targetView) {
    switchView(ctx, targetView)
  } else if (ctx.state.view === 'graph') {
    renderGraph(ctx)
  } else {
    switchView(
      ctx,
      ctx.state.view === 'diff'
        ? 'diff'
        : ctx.state.view === 'edit'
          ? 'edit'
          : 'read'
    )
  }
  ctx.els.readScroll?.scrollTo({ top: 0, behavior: 'instant' })
}

function openNewPageModal(ctx: WikiCtx, prefillTitle: string): void {
  closePopovers(ctx)
  const { newPageModal, npTitle, npFolder, npStatus, npTemplate } = ctx.els
  if (!newPageModal || !npTitle || !npFolder || !npStatus || !npTemplate) {
    return
  }
  npTitle.value = prefillTitle || ''
  npFolder.value = activePage(ctx).folder || 'Start Here'
  npStatus.value = 'draft'
  npTemplate.value = prefillTitle ? 'guide' : 'blank'
  newPageModal.hidden = false
  npTitle.focus()
}

function handleWikiTarget(ctx: WikiCtx, title: string): void {
  const existing = findPageByTitle(ctx, title)
  if (existing) {
    openPage(ctx, existing.id, 'read')
    return
  }
  openNewPageModal(ctx, title)
  toast(`Create "${title}"`)
}

function switchCtxTab(ctx: WikiCtx, tab: CtxTab): void {
  ctx.state.ctxTab = tab
  ctx.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) => {
    if (b.dataset.ctxTab === tab) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })
  if (ctx.els.ctxPanelOutline) {
    ctx.els.ctxPanelOutline.hidden = tab !== 'outline'
  }
  if (ctx.els.ctxPanelLinks) {
    ctx.els.ctxPanelLinks.hidden = tab !== 'links'
  }
  if (ctx.els.ctxPanelNotes) {
    ctx.els.ctxPanelNotes.hidden = tab !== 'notes'
  }
  if (tab === 'links') {
    renderLinksPanel(ctx)
  }
  if (tab === 'notes') {
    renderPrivateNotes(ctx)
  }
}

function toggleZen(ctx: WikiCtx, force?: boolean): void {
  const next =
    typeof force === 'boolean' ? force : ctx.root.dataset.zen !== 'true'
  ctx.root.dataset.zen = String(next)
  ctx.els.zenBtn?.setAttribute('aria-pressed', String(next))
  setTimeout(() => {
    if (cleanupIfDetached(ctx)) {
      return
    }
    moveModeGlider(ctx)
    if (ctx.state.view === 'graph') {
      renderGraph(ctx)
    }
  }, 60)
  toast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
}

function toggleTypePopover(ctx: WikiCtx): void {
  const { typePopover, typeTrigger } = ctx.els
  if (!typePopover) {
    return
  }
  const open = typePopover.hidden
  closePopovers(ctx)
  typePopover.hidden = !open
  typeTrigger?.setAttribute('aria-expanded', String(open))
}

function exportMarkdown(ctx: WikiCtx): void {
  const p = activePage(ctx)
  const md = `---\ntitle: "${p.title}"\nfolder: "${p.folder}"\nstatus: "${p.status}"\nupdated: "${p.updatedAt}"\n---\n\n${p.body}\n`
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${slugify(p.title)}.md`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast('Downloaded Markdown (.md)')
}

function exportVaultJson(ctx: WikiCtx): void {
  const payload = JSON.stringify(
    {
      schema: 'tempo-wiki-vault-v1',
      exportedAt: new Date().toISOString(),
      pages: ctx.state.pages,
      notes: ctx.state.privateNotes
    },
    null,
    2
  )
  const blob = new Blob([payload], {
    type: 'application/json;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'tempo-wiki-vault.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast('Exported full Wiki vault (.json)')
}

function resetVault(ctx: WikiCtx): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // WHY: Private browsing or storage quotas may reject localStorage removal.
  }
  ctx.state.pages = hydrateSeedPages()
  ctx.state.privateNotes = {}
  ctx.state.feedbackMap = {}
  ctx.state.activePageId = ctx.state.pages[0].id
  closePopovers(ctx)
  closeDrawers(ctx)
  renderTree(ctx)
  switchView(ctx, 'read')
  toast('Reset local edits to defaults')
}

function verifyActivePage(ctx: WikiCtx): void {
  const p = activePage(ctx)
  p.status = 'verified'
  p.updatedAt = todayIso()
  saveVault(ctx)
  renderTree(ctx)
  renderReadView(ctx)
  toast('Marked verified today')
}

function getCommands(ctx: WikiCtx): WikiCommand[] {
  return [
    ...ctx.state.pages.map((p) => ({
      label: p.title,
      meta: p.folder,
      run: () => openPage(ctx, p.id, 'read')
    })),
    {
      label: 'Mode: Read document',
      meta: '1',
      run: () => switchView(ctx, 'read')
    },
    {
      label: 'Mode: Edit Markdown',
      meta: '2',
      run: () => switchView(ctx, 'edit')
    },
    {
      label: 'Mode: History & Diff',
      meta: '3',
      run: () => switchView(ctx, 'diff')
    },
    {
      label: 'Mode: Knowledge Graph',
      meta: '4',
      run: () => switchView(ctx, 'graph')
    },
    {
      label: 'New wiki page',
      meta: 'N',
      run: () => openNewPageModal(ctx, '')
    },
    {
      label: 'Export current page (.md)',
      meta: 'MD',
      run: () => exportMarkdown(ctx)
    },
    {
      label: 'Export full vault (.json)',
      meta: 'JSON',
      run: () => exportVaultJson(ctx)
    },
    {
      label: 'Reset local edits',
      meta: 'Reset',
      run: () => resetVault(ctx)
    },
    {
      label: 'Toggle focus mode',
      meta: 'F',
      run: () => toggleZen(ctx)
    },
    {
      label: 'Open appearance / theme picker',
      meta: 'Theme',
      run: () => document.getElementById('tp-panel')?.togglePopover?.()
    },
    {
      label: 'Play / Pause music',
      meta: 'Player',
      run: () => document.dispatchEvent(new CustomEvent('player:toggle'))
    },
    {
      label: 'Next track',
      meta: 'Player',
      run: () => document.dispatchEvent(new CustomEvent('player:next'))
    }
  ]
}

function renderPalette(ctx: WikiCtx): void {
  const { palette, palInput, palList } = ctx.els
  if (!palette || !palInput || !palList) {
    return
  }
  const q = (palInput.value || '').trim().toLowerCase()
  const filtered = getCommands(ctx).filter(
    (c) =>
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.meta.toLowerCase().includes(q)
  )
  ctx.state.palIdx = Math.min(
    ctx.state.palIdx,
    Math.max(0, filtered.length - 1)
  )
  palList.innerHTML = ''
  filtered.forEach((cmd, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'pal-item'
    if (i === ctx.state.palIdx) {
      b.dataset.selected = 'true'
    }
    b.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    b.addEventListener(
      'click',
      () => {
        palette.hidden = true
        cmd.run()
      },
      { signal: ctx.ac.signal }
    )
    palList.appendChild(b)
  })
}

function openPalette(ctx: WikiCtx): void {
  const { palette, palInput } = ctx.els
  if (!palette || !palInput) {
    return
  }
  closePopovers(ctx)
  palette.hidden = false
  palInput.value = ''
  ctx.state.palIdx = 0
  renderPalette(ctx)
  palInput.focus()
}

function togglePalette(ctx: WikiCtx): void {
  const palette = ctx.els.palette
  if (!palette) {
    return
  }
  if (palette.hidden) {
    openPalette(ctx)
  } else {
    palette.hidden = true
  }
}

async function handleRootClick(ctx: WikiCtx, e: Event): Promise<void> {
  const target = e.target as HTMLElement | null
  if (!target) {
    return
  }

  const wikiBtn = target.closest<HTMLElement>('[data-wiki-target]')
  if (wikiBtn?.dataset.wikiTarget) {
    handleWikiTarget(ctx, wikiBtn.dataset.wikiTarget)
    return
  }

  const openBtn = target.closest<HTMLElement>('[data-open-page]')
  if (openBtn?.dataset.openPage) {
    openPage(ctx, openBtn.dataset.openPage)
    return
  }

  const graphOpen = target.closest<HTMLElement>('[data-graph-open]')
  if (graphOpen?.dataset.graphOpen) {
    openPage(ctx, graphOpen.dataset.graphOpen, 'read')
    return
  }

  const folderBtn = target.closest<HTMLElement>('[data-toggle-folder]')
  if (folderBtn?.dataset.toggleFolder) {
    const f = folderBtn.dataset.toggleFolder
    if (ctx.state.collapsedFolders.has(f)) {
      ctx.state.collapsedFolders.delete(f)
    } else {
      ctx.state.collapsedFolders.add(f)
    }
    renderTree(ctx)
    return
  }

  const scrollH = target.closest<HTMLElement>('[data-scroll-heading]')
  if (scrollH?.dataset.scrollHeading) {
    ctx.els.docBody
      ?.querySelector(`#${CSS.escape(scrollH.dataset.scrollHeading)}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    closeDrawers(ctx)
    return
  }

  const autoLink = target.closest<HTMLElement>('[data-autolink-from]')
  if (autoLink?.dataset.autolinkFrom) {
    const src = ctx.state.pages.find(
      (x) => x.id === autoLink.dataset.autolinkFrom
    )
    const cur = activePage(ctx)
    if (src && cur) {
      src.body = autoLinkMention(src.body, cur.title)
      saveVault(ctx)
      renderLinksPanel(ctx)
      toast(`Linked from ${src.title}`)
    }
    return
  }

  const delNote = target.closest<HTMLElement>('[data-del-note]')
  if (delNote?.dataset.delNote !== undefined) {
    const p = activePage(ctx)
    const idx = Number(delNote.dataset.delNote)
    if (ctx.state.privateNotes[p.id]) {
      ctx.state.privateNotes[p.id].splice(idx, 1)
      saveVault(ctx)
      renderPrivateNotes(ctx)
      toast('Private note deleted')
    }
    return
  }

  const memberBtn = target.closest<HTMLElement>('[data-open-member]')
  if (memberBtn?.dataset.openMember && ctx.els.memberCardPop) {
    e.stopPropagation()
    const m = MEMBERS[memberBtn.dataset.openMember]
    if (!m) {
      return
    }
    closePopovers(ctx)
    ctx.els.memberCardPop.innerHTML = `<div class="mc-top"><img src="${escapeHtml(m.avatar)}" alt="" class="avatar${m.illus ? ' is-illus' : ''}"/><div><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.handle)} · ${escapeHtml(m.role)}</span></div></div><p class="mc-bio">${escapeHtml(m.bio)}</p><div class="mc-foot"><span>Compact card · no profile</span><button type="button" class="mini-pill-btn" data-copy-handle="${escapeHtml(m.handle)}">Copy</button></div>`
    ctx.els.memberCardPop.hidden = false
    const r = memberBtn.getBoundingClientRect()
    ctx.els.memberCardPop.style.left = `${Math.min(window.innerWidth - 278, Math.max(12, r.left))}px`
    ctx.els.memberCardPop.style.top = `${r.bottom + 8 + 150 > window.innerHeight ? Math.max(12, r.top - 150) : r.bottom + 8}px`
    return
  }

  const copyHandle = target.closest<HTMLElement>('[data-copy-handle]')
  if (copyHandle?.dataset.copyHandle) {
    try {
      await navigator.clipboard.writeText(copyHandle.dataset.copyHandle)
    } catch {
      // WHY: Clipboard writes fail in restricted iframes or unfocused tabs.
    }
    toast(`Copied ${copyHandle.dataset.copyHandle}`)
    return
  }

  const insertWiki = target.closest<HTMLElement>('[data-insert-wiki]')
  if (insertWiki?.dataset.insertWiki && ctx.els.edTextarea) {
    const before = ctx.els.edTextarea.value.slice(
      0,
      ctx.els.edTextarea.selectionStart
    )
    const match = before.match(WIKI_SUGGEST_RE)
    insertTextAtCursor(
      ctx,
      `[[${insertWiki.dataset.insertWiki}]]`,
      match ? match[0].length : 0
    )
    if (ctx.els.wikiSuggest) {
      ctx.els.wikiSuggest.hidden = true
    }
  }
}

function handleKeydown(ctx: WikiCtx, e: KeyboardEvent): void {
  if (cleanupIfDetached(ctx)) {
    return
  }
  const el = e.target instanceof Element ? e.target : null
  const tag = el?.tagName || ''
  const typing =
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    togglePalette(ctx)
    return
  }

  const {
    palette,
    commitModal,
    newPageModal,
    wikiSuggest,
    typePopover,
    memberCardPop,
    treePane,
    contextPane
  } = ctx.els

  if (e.key === 'Escape') {
    if (palette && !palette.hidden) {
      palette.hidden = true
      return
    }
    if (commitModal && !commitModal.hidden) {
      commitModal.hidden = true
      return
    }
    if (newPageModal && !newPageModal.hidden) {
      newPageModal.hidden = true
      return
    }
    if (wikiSuggest && !wikiSuggest.hidden) {
      wikiSuggest.hidden = true
      return
    }
    if (
      (typePopover && !typePopover.hidden) ||
      (memberCardPop && !memberCardPop.hidden)
    ) {
      closePopovers(ctx)
      return
    }
    if (
      treePane?.dataset.drawer === 'true' ||
      contextPane?.dataset.drawer === 'true'
    ) {
      closeDrawers(ctx)
      return
    }
    if (ctx.root.dataset.zen === 'true') {
      toggleZen(ctx, false)
    }
    return
  }

  if (
    typing ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    (palette && !palette.hidden) ||
    (newPageModal && !newPageModal.hidden) ||
    (commitModal && !commitModal.hidden)
  ) {
    return
  }

  const k = e.key.toLowerCase()
  if (k === '1') {
    switchView(ctx, 'read')
  } else if (k === '2' || k === 'e') {
    switchView(ctx, 'edit')
  } else if (k === '3') {
    switchView(ctx, 'diff')
  } else if (k === '4') {
    switchView(ctx, 'graph')
  } else if (k === 'a' && ctx.state.view === 'read') {
    e.preventDefault()
    toggleTypePopover(ctx)
  } else if (k === 'n') {
    e.preventDefault()
    openNewPageModal(ctx, '')
  } else if (k === 'f') {
    e.preventDefault()
    toggleZen(ctx)
  }
}

function bindEditorAndDiff(ctx: WikiCtx): void {
  const sig = ctx.ac.signal
  ctx.els.edTitleInput?.addEventListener(
    'input',
    () => onEditorInput(ctx),
    { signal: sig }
  )
  ctx.els.edTextarea?.addEventListener(
    'input',
    () => onEditorInput(ctx),
    { signal: sig }
  )
  ctx.els.edTextarea?.addEventListener(
    'keyup',
    () => checkWikiAutocomplete(ctx),
    { signal: sig }
  )

  ctx.root.querySelectorAll<HTMLElement>('[data-md-wrap]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        const ta = ctx.els.edTextarea
        const w = b.dataset.mdWrap || ''
        if (!ta || !w) {
          return
        }
        const s = ta.selectionStart
        const end = ta.selectionEnd
        const sel = ta.value.slice(s, end) || 'text'
        ta.setRangeText(`${w}${sel}${w}`, s, end, 'end')
        ta.focus()
        onEditorInput(ctx)
      },
      { signal: sig }
    )
  })

  ctx.root.querySelectorAll<HTMLElement>('[data-md-line]').forEach((b) => {
    b.addEventListener(
      'click',
      () =>
        insertTextAtCursor(ctx, `\n${b.dataset.mdLine || ''}Section heading\n`),
      { signal: sig }
    )
  })

  ctx.root.querySelectorAll<HTMLElement>('[data-md-insert]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        const kind = b.dataset.mdInsert
        if (kind === 'callout') {
          insertTextAtCursor(
            ctx,
            '\n> [!NOTE]\n> Helpful note for readers.\n'
          )
        } else if (kind === 'check') {
          insertTextAtCursor(
            ctx,
            '\n- [ ] Action item\n- [ ] Follow-up check\n'
          )
        } else if (kind === 'table') {
          insertTextAtCursor(
            ctx,
            '\n| Column | Value |\n| --- | --- |\n| Item | Detail |\n'
          )
        }
      },
      { signal: sig }
    )
  })

  ctx.root.querySelector('#wk-insert-link-btn')?.addEventListener(
    'click',
    (e) => {
      e.stopPropagation()
      insertTextAtCursor(ctx, '[[')
      checkWikiAutocomplete(ctx)
    },
    { signal: sig }
  )

  ctx.root
    .querySelectorAll<HTMLElement>('[data-editor-pane]')
    .forEach((b) => {
      b.addEventListener(
        'click',
        () => {
          const pane = (b.dataset.editorPane as EditorPane) || 'split'
          ctx.state.editorPane = pane
          ctx.root.dataset.editorPane = pane
          ctx.root
            .querySelectorAll<HTMLElement>('[data-editor-pane]')
            .forEach((x) => {
              if (x.dataset.editorPane === pane) {
                x.dataset.active = 'true'
              } else {
                delete x.dataset.active
              }
            })
        },
        { signal: sig }
      )
    })

  ctx.root.querySelector('#wk-ed-revert-btn')?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      const latest = p.revisions[p.revisions.length - 1]
      if (!latest) {
        return
      }
      p.body = latest.body
      saveVault(ctx)
      syncEditorFromPage(ctx)
      toast('Reverted to latest snapshot')
    },
    { signal: sig }
  )

  ctx.root.querySelector('#wk-ed-commit-btn')?.addEventListener(
    'click',
    () => {
      closePopovers(ctx)
      if (!ctx.els.commitModal || !ctx.els.cmNote) {
        return
      }
      ctx.els.cmNote.value = ''
      ctx.els.commitModal.hidden = false
      ctx.els.cmNote.focus()
    },
    { signal: sig }
  )

  ctx.root
    .querySelectorAll('[data-action="close-commit"]')
    .forEach((b) =>
      b.addEventListener(
        'click',
        () => {
          if (ctx.els.commitModal) {
            ctx.els.commitModal.hidden = true
          }
        },
        { signal: sig }
      )
    )

  ctx.els.commitModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === ctx.els.commitModal && ctx.els.commitModal) {
        ctx.els.commitModal.hidden = true
      }
    },
    { signal: sig }
  )

  ctx.els.commitForm?.addEventListener(
    'submit',
    (e) => {
      e.preventDefault()
      const note = ctx.els.cmNote?.value.trim() || ''
      if (!note) {
        return
      }
      const p = activePage(ctx)
      if (ctx.state.dirtyTimer) {
        clearTimeout(ctx.state.dirtyTimer)
        ctx.state.dirtyTimer = null
      }
      p.title = (ctx.els.edTitleInput?.value || '').trim() || p.title
      p.body = ctx.els.edTextarea?.value || p.body
      p.updatedAt = todayIso()
      p.revisions.push({
        id: `r-${Date.now()}`,
        date: todayIso(),
        authorId: 'nina',
        note,
        body: p.body
      })
      saveVault(ctx)
      if (ctx.els.commitModal) {
        ctx.els.commitModal.hidden = true
      }
      if (ctx.els.edSaveState) {
        ctx.els.edSaveState.textContent = `Saved v${p.revisions.length}`
      }
      renderTree(ctx)
      renderHeaderMeta(ctx)
      renderLinksPanel(ctx)
      toast(`Saved snapshot v${p.revisions.length}`)
    },
    { signal: sig }
  )

  ctx.els.diffFromSelect?.addEventListener(
    'change',
    () => renderDiffView(ctx, true),
    { signal: sig }
  )
  ctx.els.diffToSelect?.addEventListener(
    'change',
    () => renderDiffView(ctx, true),
    { signal: sig }
  )

  ctx.root.querySelectorAll<HTMLElement>('[data-diff-mode]').forEach((b) => {
    b.addEventListener(
      'click',
      () => {
        const mode = (b.dataset.diffMode as DiffMode) || 'unified'
        ctx.state.diffMode = mode
        ctx.root
          .querySelectorAll<HTMLElement>('[data-diff-mode]')
          .forEach((x) => {
            if (x.dataset.diffMode === mode) {
              x.dataset.active = 'true'
            } else {
              delete x.dataset.active
            }
          })
        renderDiffView(ctx, true)
      },
      { signal: sig }
    )
  })

  ctx.root.querySelector('#wk-diff-restore-btn')?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      const fi = Math.max(
        0,
        Math.min(
          p.revisions.length - 1,
          Number(ctx.els.diffFromSelect?.value) || 0
        )
      )
      const snap = p.revisions[fi]
      if (!snap) {
        return
      }
      p.body = snap.body
      p.updatedAt = todayIso()
      p.revisions.push({
        id: `r-${Date.now()}`,
        date: todayIso(),
        authorId: 'nina',
        note: `Restored v${fi + 1}`,
        body: snap.body
      })
      saveVault(ctx)
      renderDiffView(ctx, false)
      toast(`Restored v${fi + 1} as new snapshot`)
    },
    { signal: sig }
  )
}

function bindModalsAndControls(ctx: WikiCtx): void {
  const sig = ctx.ac.signal

  ctx.root
    .querySelectorAll<HTMLElement>('[data-graph-scope]')
    .forEach((b) => {
      b.addEventListener(
        'click',
        () => {
          const scope = (b.dataset.graphScope as GraphScope) || 'global'
          ctx.state.graphScope = scope
          ctx.root
            .querySelectorAll<HTMLElement>('[data-graph-scope]')
            .forEach((x) => {
              if (x.dataset.graphScope === scope) {
                x.dataset.active = 'true'
              } else {
                delete x.dataset.active
              }
            })
          renderGraph(ctx)
        },
        { signal: sig }
      )
    })

  ctx.root.querySelector('#wk-graph-reheat-btn')?.addEventListener(
    'click',
    () => renderGraph(ctx),
    { signal: sig }
  )

  ctx.els.privateNoteForm?.addEventListener(
    'submit',
    (e) => {
      e.preventDefault()
      const txt = (ctx.els.privateNoteInput?.value || '').trim()
      if (!txt) {
        return
      }
      const p = activePage(ctx)
      if (!ctx.state.privateNotes[p.id]) {
        ctx.state.privateNotes[p.id] = []
      }
      ctx.state.privateNotes[p.id].unshift({
        text: txt,
        at: `${todayIso()} · local only`
      })
      if (ctx.els.privateNoteInput) {
        ctx.els.privateNoteInput.value = ''
      }
      saveVault(ctx)
      renderPrivateNotes(ctx)
      toast('Private note saved')
    },
    { signal: sig }
  )

  ctx.root.querySelector('#wk-export-md-btn')?.addEventListener(
    'click',
    () => exportMarkdown(ctx),
    { signal: sig }
  )
  ctx.root.querySelector('#wk-export-vault-btn')?.addEventListener(
    'click',
    () => exportVaultJson(ctx),
    { signal: sig }
  )
  ctx.root.querySelector('#wk-reset-vault-btn')?.addEventListener(
    'click',
    () => resetVault(ctx),
    { signal: sig }
  )

  ctx.root.querySelectorAll('[data-action="new-page"]').forEach((b) =>
    b.addEventListener('click', () => openNewPageModal(ctx, ''), {
      signal: sig
    })
  )
  ctx.root
    .querySelectorAll('[data-action="close-new-page"]')
    .forEach((b) =>
      b.addEventListener(
        'click',
        () => {
          if (ctx.els.newPageModal) {
            ctx.els.newPageModal.hidden = true
          }
        },
        { signal: sig }
      )
    )
  ctx.els.newPageModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === ctx.els.newPageModal && ctx.els.newPageModal) {
        ctx.els.newPageModal.hidden = true
      }
    },
    { signal: sig }
  )
  ctx.els.newPageForm?.addEventListener(
    'submit',
    (e) => {
      e.preventDefault()
      const title = ctx.els.npTitle?.value.trim() || ''
      if (!title) {
        return
      }
      const existing = findPageByTitle(ctx, title)
      if (existing) {
        if (ctx.els.newPageModal) {
          ctx.els.newPageModal.hidden = true
        }
        openPage(ctx, existing.id, 'edit')
        return
      }
      const folder = ctx.els.npFolder?.value || 'Start Here'
      const tpl = ctx.els.npTemplate?.value || 'blank'
      const status =
        (ctx.els.npStatus?.value as WikiPage['status']) || 'draft'
      const activeTitle = activePage(ctx).title
      const body =
        tpl === 'guide'
          ? `Brief summary of **${title}**.\n\n## Steps\n\n- [ ] Step one\n- [ ] Step two\n\n## Related\n\n- [[${activeTitle}]]`
          : tpl === 'rfc'
            ? `> [!NOTE]\n> Status: Draft proposal open for review.\n\n## Problem\n\nDescribe the gap plainly.\n\n## Proposal\n\nOutline the simplest user-first path.\n\n## Open risks\n\n- None logged yet.`
            : `Start writing **${title}** here…\n\nLink back to [[${activeTitle}]].`

      const page: WikiPage = {
        id: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
        title,
        folder,
        icon: title.charAt(0).toUpperCase(),
        authorId: 'nina',
        status,
        pinned: false,
        banner: '',
        updatedAt: todayIso(),
        isCustom: true,
        body,
        revisions: [
          {
            id: `r-${Date.now()}`,
            date: todayIso(),
            authorId: 'nina',
            note: 'Created page',
            body
          }
        ]
      }
      ctx.state.pages.push(page)
      saveVault(ctx)
      if (ctx.els.newPageModal) {
        ctx.els.newPageModal.hidden = true
      }
      ctx.state.activePageId = page.id
      renderTree(ctx)
      switchView(ctx, 'edit')
      toast(`Created "${title}"`)
    },
    { signal: sig }
  )

  ctx.els.typeTrigger?.addEventListener(
    'click',
    (e) => {
      e.stopPropagation()
      toggleTypePopover(ctx)
    },
    { signal: sig }
  )
  ctx.els.typePopover?.addEventListener(
    'click',
    (e) => e.stopPropagation(),
    { signal: sig }
  )
  ctx.els.memberCardPop?.addEventListener(
    'click',
    (e) => e.stopPropagation(),
    { signal: sig }
  )
  ctx.root.querySelectorAll<HTMLElement>('[data-set-font]').forEach((b) =>
    b.addEventListener(
      'click',
      () => applyTypePref(ctx, 'font', b.dataset.setFont || 'sans'),
      { signal: sig }
    )
  )
  ctx.root.querySelectorAll<HTMLElement>('[data-set-size]').forEach((b) =>
    b.addEventListener(
      'click',
      () => applyTypePref(ctx, 'size', b.dataset.setSize || 'md'),
      { signal: sig }
    )
  )
  ctx.root.querySelectorAll<HTMLElement>('[data-set-width]').forEach((b) =>
    b.addEventListener(
      'click',
      () => applyTypePref(ctx, 'width', b.dataset.setWidth || 'normal'),
      { signal: sig }
    )
  )

  ctx.els.palette?.addEventListener(
    'click',
    (e) => {
      if (e.target === ctx.els.palette && ctx.els.palette) {
        ctx.els.palette.hidden = true
      }
    },
    { signal: sig }
  )
  ctx.els.palInput?.addEventListener(
    'input',
    () => {
      ctx.state.palIdx = 0
      renderPalette(ctx)
    },
    { signal: sig }
  )
  ctx.els.palInput?.addEventListener(
    'keydown',
    (e) => {
      const items = Array.from(
        ctx.els.palList?.querySelectorAll<HTMLButtonElement>('.pal-item') ||
          []
      )
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        ctx.state.palIdx =
          (ctx.state.palIdx + 1) % Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        ctx.state.palIdx =
          (ctx.state.palIdx - 1 + items.length) % Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'Enter' && items[ctx.state.palIdx]) {
        e.preventDefault()
        items[ctx.state.palIdx].click()
      }
    },
    { signal: sig }
  )
}

function bindEvents(ctx: WikiCtx): void {
  const sig = ctx.ac.signal

  ctx.root.addEventListener(
    'click',
    (e) => {
      void handleRootClick(ctx, e)
    },
    { signal: sig }
  )

  ctx.root.querySelectorAll<HTMLElement>('[data-set-view]').forEach((b) =>
    b.addEventListener(
      'click',
      () => switchView(ctx, (b.dataset.setView as ViewMode) || 'read'),
      { signal: sig }
    )
  )
  ctx.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) =>
    b.addEventListener(
      'click',
      () => switchCtxTab(ctx, (b.dataset.ctxTab as CtxTab) || 'outline'),
      { signal: sig }
    )
  )
  ctx.root.querySelector('[data-action="open-tree"]')?.addEventListener(
    'click',
    () => {
      if (ctx.els.treePane) {
        ctx.els.treePane.dataset.drawer = 'true'
      }
      if (ctx.els.drawerScrim) {
        ctx.els.drawerScrim.hidden = false
      }
    },
    { signal: sig }
  )
  ctx.root.querySelector('#wk-close-tree-btn')?.addEventListener(
    'click',
    () => closeDrawers(ctx),
    { signal: sig }
  )
  ctx.root.querySelector('[data-action="open-ctx"]')?.addEventListener(
    'click',
    () => {
      if (ctx.els.contextPane) {
        ctx.els.contextPane.dataset.drawer = 'true'
      }
      if (ctx.els.drawerScrim) {
        ctx.els.drawerScrim.hidden = false
      }
    },
    { signal: sig }
  )
  ctx.root.querySelector('#wk-close-ctx-btn')?.addEventListener(
    'click',
    () => closeDrawers(ctx),
    { signal: sig }
  )
  ctx.els.drawerScrim?.addEventListener(
    'click',
    () => closeDrawers(ctx),
    { signal: sig }
  )
  ctx.els.zenBtn?.addEventListener(
    'click',
    () => toggleZen(ctx),
    { signal: sig }
  )
  ctx.els.treeSearchInput?.addEventListener(
    'input',
    (e) => {
      ctx.state.treeQuery = (e.target as HTMLInputElement).value
      renderTree(ctx)
    },
    { signal: sig }
  )

  ctx.els.docPinBtn?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      p.pinned = !p.pinned
      saveVault(ctx)
      renderTree(ctx)
      renderReadView(ctx)
      toast(p.pinned ? 'Pinned page' : 'Unpinned page')
    },
    { signal: sig }
  )
  ctx.root.querySelector('#wk-banner-verify-btn')?.addEventListener(
    'click',
    () => verifyActivePage(ctx),
    { signal: sig }
  )
  ctx.els.ctxVerifyBtn?.addEventListener(
    'click',
    () => verifyActivePage(ctx),
    { signal: sig }
  )
  ctx.root.querySelector('#wk-ctx-print-btn')?.addEventListener(
    'click',
    () => window.print(),
    { signal: sig }
  )
  ctx.els.ctxDeleteBtn?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      if (!p.isCustom) {
        return
      }
      ctx.state.pages = ctx.state.pages.filter((x) => x.id !== p.id)
      ctx.state.activePageId = ctx.state.pages[0].id
      saveVault(ctx)
      renderTree(ctx)
      switchView(ctx, 'read')
      toast('Custom page deleted')
    },
    { signal: sig }
  )

  ctx.els.fbHelpfulBtn?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      ctx.state.feedbackMap[p.id] =
        ctx.state.feedbackMap[p.id] === 'helpful' ? '' : 'helpful'
      saveVault(ctx)
      renderReadView(ctx)
      toast('Thanks — noted locally')
    },
    { signal: sig }
  )
  ctx.els.fbStaleBtn?.addEventListener(
    'click',
    () => {
      const p = activePage(ctx)
      ctx.state.feedbackMap[p.id] = 'stale'
      p.status = 'stale'
      saveVault(ctx)
      renderTree(ctx)
      renderReadView(ctx)
      toast('Flagged as needs review')
    },
    { signal: sig }
  )

  ctx.els.prevPageBtn?.addEventListener(
    'click',
    () => {
      const id = ctx.els.prevPageBtn?.dataset.jumpId
      if (id) {
        openPage(ctx, id, 'read')
      }
    },
    { signal: sig }
  )
  ctx.els.nextPageBtn?.addEventListener(
    'click',
    () => {
      const id = ctx.els.nextPageBtn?.dataset.jumpId
      if (id) {
        openPage(ctx, id, 'read')
      }
    },
    { signal: sig }
  )

  ctx.els.readScroll?.addEventListener(
    'scroll',
    () => {
      if (ctx.state.scrollRaf !== null) {
        return
      }
      ctx.state.scrollRaf = requestAnimationFrame(() => {
        ctx.state.scrollRaf = null
        const readScroll = ctx.els.readScroll
        if (!readScroll) {
          return
        }
        const headings = Array.from(
          ctx.els.docBody?.querySelectorAll<HTMLElement>('h2, h3') || []
        )
        let curId = headings[0]?.id || ''
        const ref = readScroll.scrollTop + 90
        for (const h of headings) {
          if (h.offsetTop <= ref) {
            curId = h.id
          }
        }
        ctx.els.tocList
          ?.querySelectorAll<HTMLElement>('.toc-link')
          .forEach((el) => {
            if (el.dataset.scrollHeading === curId) {
              el.dataset.active = 'true'
            } else {
              delete el.dataset.active
            }
          })
      })
    },
    { passive: true, signal: sig }
  )

  document.addEventListener(
    'click',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      closePopovers(ctx)
      if (ctx.els.wikiSuggest) {
        ctx.els.wikiSuggest.hidden = true
      }
    },
    { signal: sig }
  )

  document.addEventListener(
    'rail:search',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      togglePalette(ctx)
    },
    { signal: sig }
  )

  document.addEventListener(
    'keydown',
    (e) => handleKeydown(ctx, e),
    { signal: sig }
  )

  window.addEventListener(
    'resize',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }
      moveModeGlider(ctx)
      if (
        window.innerWidth > 1180 &&
        ctx.els.contextPane?.dataset.drawer === 'true'
      ) {
        closeDrawers(ctx)
      }
      if (
        window.innerWidth > 820 &&
        ctx.els.treePane?.dataset.drawer === 'true'
      ) {
        closeDrawers(ctx)
      }
      if (ctx.state.view === 'graph') {
        renderGraph(ctx)
      }
    },
    { passive: true, signal: sig }
  )

  bindEditorAndDiff(ctx)
  bindModalsAndControls(ctx)
}

function queryEls(root: HTMLElement): WikiEls {
  return {
    treePane: root.querySelector('#wk-tree-pane'),
    treeList: root.querySelector('#wk-tree-list'),
    treeCount: root.querySelector('#wk-tree-count'),
    treeSearchInput: root.querySelector('#wk-tree-search-input'),
    modeTabsEl: root.querySelector('#wk-mode-tabs'),
    modeGlider: root.querySelector('#wk-mode-glider'),
    bcFolder: root.querySelector('#wk-bc-folder'),
    bcTitle: root.querySelector('#wk-bc-title'),
    stageStatusPill: root.querySelector('#wk-stage-status-pill'),
    zenBtn: root.querySelector('#wk-zen-btn'),
    viewRead: root.querySelector('#wk-view-read'),
    viewEdit: root.querySelector('#wk-view-edit'),
    viewDiff: root.querySelector('#wk-view-diff'),
    viewGraph: root.querySelector('#wk-view-graph'),
    readScroll: root.querySelector('#wk-read-scroll'),
    staleBanner: root.querySelector('#wk-stale-banner'),
    docBanner: root.querySelector('#wk-doc-banner'),
    docBannerImg: root.querySelector('#wk-doc-banner-img'),
    docIcon: root.querySelector('#wk-doc-icon'),
    docFolderTag: root.querySelector('#wk-doc-folder-tag'),
    docPinBtn: root.querySelector('#wk-doc-pin-btn'),
    docTitle: root.querySelector('#wk-doc-title'),
    docMetaRow: root.querySelector('#wk-doc-meta-row'),
    docBody: root.querySelector('#wk-doc-body'),
    docBacklinksFoot: root.querySelector('#wk-doc-backlinks-foot'),
    fbHelpfulBtn: root.querySelector('#wk-fb-helpful-btn'),
    fbStaleBtn: root.querySelector('#wk-fb-stale-btn'),
    dfStatus: root.querySelector('#wk-df-status'),
    prevPageBtn: root.querySelector('#wk-prev-page-btn'),
    prevPageTitle: root.querySelector('#wk-prev-page-title'),
    nextPageBtn: root.querySelector('#wk-next-page-btn'),
    nextPageTitle: root.querySelector('#wk-next-page-title'),
    edTitleInput: root.querySelector('#wk-ed-title-input'),
    edTextarea: root.querySelector('#wk-ed-textarea'),
    edPrevTitle: root.querySelector('#wk-ed-prev-title'),
    edPreviewBody: root.querySelector('#wk-ed-preview-body'),
    edSaveState: root.querySelector('#wk-ed-save-state'),
    edStats: root.querySelector('#wk-ed-stats'),
    wikiSuggest: root.querySelector('#wk-wiki-suggest'),
    diffFromSelect: root.querySelector('#wk-diff-from-select'),
    diffToSelect: root.querySelector('#wk-diff-to-select'),
    diffStatAdd: root.querySelector('#wk-diff-stat-add'),
    diffStatDel: root.querySelector('#wk-diff-stat-del'),
    diffRevMeta: root.querySelector('#wk-diff-rev-meta'),
    diffOutput: root.querySelector('#wk-diff-output'),
    graphLegend: root.querySelector('#wk-graph-legend'),
    graphStat: root.querySelector('#wk-graph-stat'),
    graphStage: root.querySelector('#wk-graph-stage'),
    graphSvg: root.querySelector('#wk-graph-svg'),
    graphHud: root.querySelector('#wk-graph-hud'),
    graphFallback: root.querySelector('#wk-graph-fallback'),
    contextPane: root.querySelector('#wk-context-pane'),
    ctxPanelOutline: root.querySelector('#wk-ctx-panel-outline'),
    ctxPanelLinks: root.querySelector('#wk-ctx-panel-links'),
    ctxPanelNotes: root.querySelector('#wk-ctx-panel-notes'),
    linksCountBadge: root.querySelector('#wk-links-count-badge'),
    tocList: root.querySelector('#wk-toc-list'),
    metaCard: root.querySelector('#wk-meta-card'),
    ctxVerifyBtn: root.querySelector('#wk-ctx-verify-btn'),
    ctxDeleteBtn: root.querySelector('#wk-ctx-delete-btn'),
    privateNoteForm: root.querySelector('#wk-private-note-form'),
    privateNoteInput: root.querySelector('#wk-private-note-input'),
    privateNotesList: root.querySelector('#wk-private-notes-list'),
    typePopover: root.querySelector('#wk-type-popover'),
    typeTrigger: root.querySelector('#wk-type-trigger'),
    memberCardPop: root.querySelector('#wk-member-card-pop'),
    drawerScrim: root.querySelector('#wk-drawer-scrim'),
    newPageModal: root.querySelector('#wk-new-page-modal'),
    newPageForm: root.querySelector('#wk-new-page-form'),
    npTitle: root.querySelector('#wk-np-title'),
    npFolder: root.querySelector('#wk-np-folder'),
    npStatus: root.querySelector('#wk-np-status'),
    npTemplate: root.querySelector('#wk-np-template'),
    commitModal: root.querySelector('#wk-commit-modal'),
    commitForm: root.querySelector('#wk-commit-form'),
    cmNote: root.querySelector('#wk-cm-note'),
    palette: root.querySelector('#wk-palette'),
    palInput: root.querySelector('#wk-palette-input'),
    palList: root.querySelector('#wk-palette-list')
  }
}

export function initWiki(): void {
  const root = document.getElementById('wiki')
  if (!root || root.dataset.wired === 'true') {
    return
  }
  root.dataset.wired = 'true'

  const saved = readSavedVault()
  const pages =
    saved?.pages && Array.isArray(saved.pages) && saved.pages.length
      ? saved.pages
      : hydrateSeedPages()

  const ctx: WikiCtx = {
    root,
    els: queryEls(root),
    state: {
      pages,
      privateNotes:
        saved?.notes && typeof saved.notes === 'object' ? saved.notes : {},
      feedbackMap:
        saved?.feedback && typeof saved.feedback === 'object'
          ? saved.feedback
          : {},
      collapsedFolders: new Set<string>(),
      activePageId: pages[0].id,
      view: 'read',
      ctxTab: 'outline',
      treeQuery: '',
      editorPane: 'split',
      diffMode: 'unified',
      graphScope: 'global',
      dirtyTimer: null,
      d3Sim: null,
      mdReady: false,
      markedLib: null,
      purifyLib: null,
      palIdx: 0,
      scrollRaf: null
    },
    ac: new AbortController(),
    ro: null
  }

  try {
    applyTypePref(
      ctx,
      'font',
      localStorage.getItem('tempo_wiki_font_v1') || 'sans'
    )
    applyTypePref(
      ctx,
      'size',
      localStorage.getItem('tempo_wiki_size_v1') || 'md'
    )
    applyTypePref(
      ctx,
      'width',
      localStorage.getItem('tempo_wiki_width_v1') || 'normal'
    )
  } catch {
    applyTypePref(ctx, 'font', 'sans')
  }

  if (typeof ResizeObserver !== 'undefined' && ctx.els.modeTabsEl) {
    ctx.ro = new ResizeObserver(() => {
      if (!cleanupIfDetached(ctx)) {
        moveModeGlider(ctx)
      }
    })
    ctx.ro.observe(ctx.els.modeTabsEl)
  }

  bindEvents(ctx)
  renderTree(ctx)
  switchView(ctx, 'read')
  requestAnimationFrame(() => requestAnimationFrame(() => moveModeGlider(ctx)))

  void ensureMarkdownStack(ctx).finally(() => {
    if (cleanupIfDetached(ctx)) {
      return
    }
    if (ctx.state.view === 'read') {
      renderReadView(ctx)
    } else if (ctx.state.view === 'edit') {
      syncEditorFromPage(ctx)
    }
    requestAnimationFrame(() => moveModeGlider(ctx))
  })
}

function bootWiki(): void {
  initWiki()
  if (navBound) {
    return
  }
  navBound = true
  window.navigation?.addEventListener('navigatesuccess', initWiki)
  window.addEventListener('popstate', initWiki)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootWiki, { once: true })
} else {
  bootWiki()
}
