interface Author {
  name: string
  role: string
  avatar: string
  illus?: boolean
}

interface EssayParagraph {
  id: string
  text: string
  fn?: string
}

interface EssaySection {
  id: string
  heading: string
  paragraphs: EssayParagraph[]
  quote?: string
  codeFile?: string
  code?: string
}

interface EssayResponse {
  author: string
  avatar: string
  illus?: boolean
  time: string
  text: string
}

interface Essay {
  id: string
  title: string
  summary: string
  category: string
  authorId: string
  date: string
  readMin: number
  image: string
  cap: string
  tags: string[]
  initialProgress: number
  tldr: string[]
  sections: EssaySection[]
  footnotes: string[]
  responses: EssayResponse[]
}

interface SavedNote {
  pId: string
  text: string
}

interface PaletteCommand {
  label: string
  meta: string
  run: () => void
}

interface JournalEls {
  root: HTMLElement
  viewIndex: HTMLElement | null
  viewArticle: HTMLElement | null
  indexTabsEl: HTMLElement | null
  tabGlider: HTMLElement | null
  indexScroll: HTMLElement | null
  featuredCard: HTMLElement | null
  essayListEl: HTMLElement | null
  essayCountLabel: HTMLElement | null
  indexEmpty: HTMLElement | null
  activeFilterBar: HTMLElement | null
  activeFilterLabel: HTMLElement | null
  indexSearchInput: HTMLInputElement | null
  articleBar: HTMLElement | null
  articleScroll: HTMLElement | null
  essayHeader: HTMLElement | null
  readProgress: HTMLElement | null
  abCat: HTMLElement | null
  abLiveTitle: HTMLElement | null
  artCat: HTMLElement | null
  artDate: HTMLElement | null
  artReadTime: HTMLElement | null
  artTitle: HTMLElement | null
  artSummary: HTMLElement | null
  artAvatar: HTMLImageElement | null
  artAuthorName: HTMLElement | null
  artAuthorRole: HTMLElement | null
  artHeroImg: HTMLImageElement | null
  artHeroCap: HTMLElement | null
  artTldr: HTMLElement | null
  essayBody: HTMLElement | null
  resumeBanner: HTMLElement | null
  resumeText: HTMLElement | null
  articleSaveBtn: HTMLButtonElement | null
  prevEssayBtn: HTMLButtonElement | null
  prevEssayTitle: HTMLElement | null
  nextEssayBtn: HTMLButtonElement | null
  nextEssayTitle: HTMLElement | null
  respCount: HTMLElement | null
  respInput: HTMLInputElement | null
  respList: HTMLElement | null
  contextPane: HTMLElement | null
  ctxIndexTabs: HTMLElement | null
  ctxArticleTabs: HTMLElement | null
  ctxIndexPanel: HTMLElement | null
  ctxArticlePanel: HTMLElement | null
  subQueue: HTMLElement | null
  subHighlights: HTMLElement | null
  subOutline: HTMLElement | null
  subNotes: HTMLElement | null
  queueListEl: HTMLElement | null
  queueTotalTime: HTMLElement | null
  globalNotesList: HTMLElement | null
  articleNotesList: HTMLElement | null
  tocList: HTMLElement | null
  etaPct: HTMLElement | null
  etaMin: HTMLElement | null
  typePopover: HTMLElement | null
  typeTrigger: HTMLButtonElement | null
  zenBtn: HTMLButtonElement | null
  drawerScrim: HTMLElement | null
  lightbox: HTMLElement | null
  lbImg: HTMLImageElement | null
  lbCap: HTMLElement | null
  draftModal: HTMLElement | null
  draftForm: HTMLFormElement | null
  ndTitle: HTMLInputElement | null
  ndCat: HTMLSelectElement | null
  ndTags: HTMLInputElement | null
  ndBody: HTMLTextAreaElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface JournalState {
  essays: Essay[]
  activeFilter: string
  activeTag: string
  searchTerm: string
  activeEssayId: string
  indexScrollTop: number
  draftSeq: number
  palIdx: number
  savedSet: Set<string>
  progressMap: Record<string, number>
  notesMap: Record<string, SavedNote[]>
  headerObserver: IntersectionObserver | null
  resizeObserver: ResizeObserver | null
  scrollRaf: number | null
  controller: AbortController
}

interface JournalCtx {
  els: JournalEls
  state: JournalState
}

const AUTHORS: Record<string, Author> = {
  maya: {
    name: 'Maya Lin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    name: 'Daniel Okafor',
    role: 'Staff Engineer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    name: 'Hana Sato',
    role: 'Color & Motion',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    name: 'Claire Moreau',
    role: 'Systems',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    name: 'Tomas Lind',
    role: 'Frontend',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    name: 'Nina Alvarez',
    role: 'Editor',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const PHOTOS = {
  room: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
  desk: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
  lake: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
  night:
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
  arch: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82'
}

const ESSAY_DATA: Essay[] = [
  {
    id: 'e-1',
    title: 'Designing dark reading surfaces that stay quiet for hours',
    summary:
      'Why lowering surface contrast, retiring static noise overlays, and choosing warm highlights cuts late-night reading fatigue dramatically.',
    category: 'Design',
    authorId: 'maya',
    date: 'Dec 20, 2026',
    readMin: 7,
    image: PHOTOS.room,
    cap: 'Natural light over dark wood — deep quiet surfaces framed by gentle pockets of warmth.',
    tags: ['color', 'reading', 'dark-mode'],
    initialProgress: 38,
    tldr: [
      'Keep resting UI chrome strictly low-chroma so imagery and writing lead.',
      'Match code-well polarity to light themes rather than dropping dark bricks on paper.',
      'Respect reader control: size, typeface, measure, and saved position persist locally.'
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Why most dark apps quietly tire you out',
        paragraphs: [
          {
            id: 'p1',
            text: 'Most dark interfaces optimize for the first five seconds of a launch screenshot. Cool blue-slate backgrounds paired with saturated cyan or violet highlights pop sharply in a thumbnail, then steadily tax your eyes after forty minutes of actual reading.'
          },
          {
            id: 'p2',
            text: 'Softening pure black into deep espresso or calm midnight ink — and shifting body text down from harsh white to warm steamed milk — drops peak glare while keeping contrast comfortably above AAA.'
          }
        ],
        quote:
          '“Calm software treats color like a dimmer switch on a reading lamp, never like a billboard on a highway.”'
      },
      {
        id: 'sec-2',
        heading: 'Surface separation without visual noise',
        paragraphs: [
          {
            id: 'p3',
            text: 'Adding synthetic grain, heavy drop shadows, or nested translucent borders often tries to compensate for poor tonal spacing. When your outer tray, sidebar, reading stage, and elevated controls sit on deliberate value steps, the layout holds together cleanly with zero decoration.',
            fn: '1'
          }
        ],
        codeFile: 'surface-tokens.css',
        code: ':root {\n  --bg: #0e0b09;\n  --panel-bg: #15110e;\n  --ink: #f4efe8;\n  --ink-2: #c9bbac;\n  --accent: #e59c4c;\n}\n\n.essay-body {\n  font-size: var(--reader-size, 16.5px);\n  line-height: 1.78;\n  max-width: var(--reader-width, 66ch);\n}'
      },
      {
        id: 'sec-3',
        heading: 'Handing control back to the reader',
        paragraphs: [
          {
            id: 'p4',
            text: 'A blog post isn’t a poster — readers have wildly different monitors, lighting, and eyesight. Opening `Aa` at the top lets anyone switch between crisp sans and editorial serif, step text size cleanly, or widen the line measure without breaking alignment.'
          }
        ]
      }
    ],
    footnotes: [
      'Tested across glossy OLED laptops and matte 27-inch office IPS panels at 40% and 75% brightness.'
    ],
    responses: [
      {
        author: 'Daniel Okafor',
        avatar: AUTHORS.daniel.avatar,
        time: '2h ago',
        text: 'Switching to pure tonal steps on Newsprint and Indigo made both feel way calmer than the noisy builds.'
      },
      {
        author: 'Claire Moreau',
        avatar: AUTHORS.claire.avatar,
        time: '52m ago',
        text: 'Love that the Index remembers my exact scroll spot when hitting back.'
      }
    ]
  },
  {
    id: 'e-2',
    title: 'Compositor-first layouts: why smooth sidebars avoid grid reflow',
    summary:
      'Replacing animated track sizes with transform glides and cached measurements so scrolling stays locked to 120Hz on integrated laptops.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Dec 16, 2026',
    readMin: 6,
    image: PHOTOS.desk,
    cap: 'Clean laptop workspace — testing frame pacing at 40% screen brightness.',
    tags: ['performance', 'css'],
    initialProgress: 0,
    tldr: [
      'Avoid animating `grid-template-columns` or `width` over long prose columns.',
      'Measure once inside `ResizeObserver`, then animate purely with `translate3d()`.',
      'Throttle scroll listeners through `requestAnimationFrame` so progress bars never hitch.'
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Why text reflow breaks motion feel',
        paragraphs: [
          {
            id: 'p1',
            text: 'Animating a sidebar width looks simple in CSS until every paragraph inside the adjacent column has to re-wrap sixty times per second. On modest laptop GPUs those layout passes push frame times past 16ms immediately.'
          }
        ],
        quote:
          '“The smoothest UI transitions move pixels that were already laid out.”'
      },
      {
        id: 'sec-2',
        heading: 'Gliding with cached geometry',
        paragraphs: [
          {
            id: 'p2',
            text: 'By giving focus mode a GPU transform glide and letting `IntersectionObserver` handle header title swaps, your scroll thread stays almost completely idle.',
            fn: '1'
          }
        ],
        codeFile: 'glider.css',
        code: '.tab-glider {\n  transition: transform 240ms var(--spring),\n    width 220ms var(--ease);\n  will-change: transform;\n}'
      }
    ],
    footnotes: [
      'Measured in Chrome DevTools Performance panel with 4× CPU throttling enabled.'
    ],
    responses: [
      {
        author: 'Tomas Lind',
        avatar: AUTHORS.tomas.avatar,
        illus: true,
        time: '4h ago',
        text: 'Night and day difference on integrated graphics when toggling focus mode.'
      }
    ]
  },
  {
    id: 'e-3',
    title: 'What alpine photography taught us about light theme contrast',
    summary:
      'Balanced mid-tones prevent glare on bright displays without turning your entire paper surface into flat beige.',
    category: 'Craft',
    authorId: 'claire',
    date: 'Dec 11, 2026',
    readMin: 5,
    image: PHOTOS.lake,
    cap: 'Morning reflections — crisp sky contrast balanced by dark shoreline ink.',
    tags: ['color', 'accessibility'],
    initialProgress: 100,
    tldr: [
      'Pair bright paper reading planes with a slightly deeper outer tray for instant depth.',
      'Reserve low-contrast muted ink strictly for timestamps and metadata.',
      'Butter, Lilac, and Newsprint each hold well past WCAG AA contrast ratios.'
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Separating tray from page',
        paragraphs: [
          {
            id: 'p1',
            text: 'Daylight themes collapse into flat snowstorms when every surface shares the same luminance. Dropping the surrounding frame just a few points lets white or cotton paper lift naturally with zero drop shadow clutter.'
          }
        ]
      },
      {
        id: 'sec-2',
        heading: 'Keeping secondary ink readable',
        paragraphs: [
          {
            id: 'p2',
            text: 'Muted gray text often sneaks down toward 2.8:1 contrast on pale cream backgrounds. Testing ink tokens directly against `--panel-solid` keeps every caption sharp in sunlight.'
          }
        ]
      }
    ],
    footnotes: [],
    responses: [
      {
        author: 'Maya Lin',
        avatar: AUTHORS.maya.avatar,
        time: '1d ago',
        text: 'Newsprint with `#26408b` indigo ink has quickly become my daytime default.'
      }
    ]
  },
  {
    id: 'e-4',
    title: 'Neon restraint: letting tiny accents carry dark rooms',
    summary:
      'Notes from Tokyo street photography on framing deep shadow pools so luminous signals read in a single glance.',
    category: 'Design',
    authorId: 'hana',
    date: 'Dec 04, 2026',
    readMin: 8,
    image: PHOTOS.night,
    cap: 'Shinjuku rain — deep shadows giving tiny highlights unmistakable clarity.',
    tags: ['color', 'dark-mode'],
    initialProgress: 22,
    tldr: [
      'Strong accents work best when they cover less than five percent of the viewport.',
      'Deepen background chrome rather than increasing glow opacity.',
      'Give active focus rings crisp 1px contrast before adding ambient wash.'
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Shadow is what makes light legible',
        paragraphs: [
          {
            id: 'p1',
            text: 'A bright vermilion or brass button reads unmistakably when surrounded by quiet gunmetal or Prussian ink. Spread that same saturated hue across borders and panels, and every button loses priority instantly.'
          }
        ],
        quote: '“When everything glows, nothing signals.”'
      },
      {
        id: 'sec-2',
        heading: 'Calibrating ambient washes',
        paragraphs: [
          {
            id: 'p2',
            text: 'Subtle radial corner gradients anchor the shell gently inside the viewport — and toggling Soft backdrop glow off lets pure minimalism take over whenever you prefer.'
          }
        ]
      }
    ],
    footnotes: [],
    responses: [
      {
        author: 'Daniel Okafor',
        avatar: AUTHORS.daniel.avatar,
        time: '3d ago',
        text: 'Fjord and Noir nail this balance.'
      }
    ]
  },
  {
    id: 'e-5',
    title: 'Matching code-well polarity inside print-inspired interfaces',
    summary:
      'Why hardcoded black bricks punch holes right through light essays—and how light tonal syntax wells fix rhythm immediately.',
    category: 'Engineering',
    authorId: 'tomas',
    date: 'Nov 28, 2026',
    readMin: 4,
    image: PHOTOS.arch,
    cap: 'Concrete and glass — cohesive material values from headline to code block.',
    tags: ['css', 'reading'],
    initialProgress: 0,
    tldr: [
      'Bind `--code-bg`, `--code-bar`, and syntax colors directly inside each theme block.',
      'Keep monospace sizing scaled slightly smaller (`0.8em`) to align x-height with prose.',
      'Add `scrollbar-gutter: stable` so wide snippets never shift layout when overflowing.'
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Ending black rectangle fatigue',
        paragraphs: [
          {
            id: 'p1',
            text: 'Whenever a light paper blog drops a `#1e1e1e` terminal block in the middle of an essay, your eyes have to re-adapt to dark contrast twice per screen. Matching code polarity to the page keeps reading effortless.'
          }
        ],
        codeFile: 'newsprint-code.css',
        code: '.shell[data-preset="newsprint"] {\n  --code-bg: #eeede7;\n  --code-bar: #e3e2da;\n  --code-ink: #1b1c1f;\n  --tok-prop: #26408b;\n}'
      }
    ],
    footnotes: [],
    responses: []
  }
]

const STORAGE_SAVED = 'tempo_journal_saved_v1'
const STORAGE_PROGRESS = 'tempo_journal_prog_v1'
const STORAGE_NOTES = 'tempo_journal_notes_v1'
const STORAGE_LAYOUT = 'tempo_journal_layout_v1'

const ESCAPE_RE = /[&<>"']/g
const INLINE_CODE_RE = /`([^`]+)`/g
const CSS_TOKEN_RE =
  /(@[a-z-]+)|(--[a-z0-9-]+|[a-z-]+(?=\s*:))|\b(calc|var|none|auto|grid|rgba)\b/gi
const WS_RE = /\s+/g
const PARA_SPLIT_RE = /\r?\n\s*\r?\n/
const HASH_PREFIX_RE = /^#/

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

let navBound = false

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '').replace(ESCAPE_RE, (ch) => HTML_ENTITIES[ch] ?? ch)
}

function inlineMd(value: string): string {
  return escapeHtml(value).replace(INLINE_CODE_RE, '<code>$1</code>')
}

function highlightCss(codeEl: Element): void {
  const el = codeEl as HTMLElement
  if (el.dataset.hl === 'true') {
    return
  }

  el.dataset.hl = 'true'
  const src = el.textContent ?? ''
  let out = ''
  let last = 0
  CSS_TOKEN_RE.lastIndex = 0
  let match = CSS_TOKEN_RE.exec(src)

  while (match !== null) {
    out += escapeHtml(src.slice(last, match.index))

    if (match[1]) {
      out += `<span class="tk-at">${escapeHtml(match[1])}</span>`
    } else if (match[2]) {
      out += `<span class="tk-prop">${escapeHtml(match[2])}</span>`
    } else if (match[3]) {
      out += `<span class="tk-val">${escapeHtml(match[3])}</span>`
    }

    last = CSS_TOKEN_RE.lastIndex
    match = CSS_TOKEN_RE.exec(src)
  }

  out += escapeHtml(src.slice(last))
  el.innerHTML = out
}

function shellToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function loadJsonStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function saveStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // WHY: localStorage can fail in private browsing or restricted iframes.
  }
}

function loadStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function cleanupIfDetached(ctx: JournalCtx): boolean {
  if (ctx.els.root.isConnected) {
    return false
  }

  ctx.state.resizeObserver?.disconnect()
  ctx.state.headerObserver?.disconnect()

  if (ctx.state.scrollRaf !== null) {
    cancelAnimationFrame(ctx.state.scrollRaf)
    ctx.state.scrollRaf = null
  }

  ctx.state.controller.abort()
  return true
}

function moveTabGlider(ctx: JournalCtx): void {
  const { tabGlider, indexTabsEl, viewIndex } = ctx.els
  if (!tabGlider || !indexTabsEl || viewIndex?.hidden) {
    return
  }

  const active = indexTabsEl.querySelector<HTMLElement>(
    '.ft-btn[data-active="true"]'
  )
  if (!active || active.offsetWidth === 0) {
    return
  }

  tabGlider.style.width = `${active.offsetWidth}px`
  tabGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function applyTypePref(
  ctx: JournalCtx,
  key: 'font' | 'size' | 'width',
  value: string
): void {
  const attr =
    key === 'font'
      ? 'readerFont'
      : key === 'size'
        ? 'readerSize'
        : 'readerWidth'
  const selector =
    key === 'font'
      ? '[data-set-font]'
      : key === 'size'
        ? '[data-set-size]'
        : '[data-set-width]'
  const prop =
    key === 'font' ? 'setFont' : key === 'size' ? 'setSize' : 'setWidth'

  ctx.els.root.dataset[attr] = value
  ctx.els.root.querySelectorAll<HTMLElement>(selector).forEach((btn) => {
    if (btn.dataset[prop] === value) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  })
  saveStorage(`tempo_journal_${key}_v1`, value)
}

function setLayout(ctx: JournalCtx, layout: string, silent = false): void {
  ctx.els.root.dataset.layout = layout
  ctx.els.root
    .querySelectorAll<HTMLElement>('[data-set-layout]')
    .forEach((btn) => {
      if (btn.dataset.setLayout === layout) {
        btn.dataset.active = 'true'
      } else {
        delete btn.dataset.active
      }
    })

  if (!silent) {
    saveStorage(STORAGE_LAYOUT, layout)
  }
}

function syncProgressUI(ctx: JournalCtx): void {
  ctx.state.essays.forEach((essay) => {
    const pct = Math.min(
      100,
      Math.max(0, Math.round(ctx.state.progressMap[essay.id] ?? 0))
    )
    const label = ctx.els.root.querySelector<HTMLElement>(
      `[data-progress-label="${essay.id}"]`
    )
    const wrap = ctx.els.root.querySelector<HTMLElement>(
      `[data-progress-wrap="${essay.id}"]`
    )
    const bar = ctx.els.root.querySelector<HTMLElement>(
      `[data-progress-bar="${essay.id}"]`
    )

    if (label) {
      label.hidden = pct === 0
      label.textContent = pct >= 100 ? 'Finished' : `${pct}% read`
      label.classList.toggle('is-done', pct >= 100)
    }

    if (wrap) {
      wrap.hidden = pct === 0
      wrap.classList.toggle('is-done', pct >= 100)
    }

    if (bar) {
      bar.style.width = `${pct}%`
    }
  })
}

function openDrawer(ctx: JournalCtx): void {
  if (ctx.els.contextPane) {
    ctx.els.contextPane.dataset.drawer = 'true'
  }

  if (ctx.els.drawerScrim) {
    ctx.els.drawerScrim.hidden = false
  }
}

function closeDrawer(ctx: JournalCtx): void {
  if (ctx.els.contextPane) {
    delete ctx.els.contextPane.dataset.drawer
  }

  if (ctx.els.drawerScrim) {
    ctx.els.drawerScrim.hidden = true
  }
}

function closeTypePopover(ctx: JournalCtx): void {
  if (ctx.els.typePopover) {
    ctx.els.typePopover.hidden = true
  }

  ctx.els.typeTrigger?.setAttribute('aria-expanded', 'false')
}

function toggleTypePopover(ctx: JournalCtx): void {
  if (!ctx.els.typePopover) {
    return
  }

  const willOpen = ctx.els.typePopover.hidden
  ctx.els.typePopover.hidden = !willOpen
  ctx.els.typeTrigger?.setAttribute('aria-expanded', String(willOpen))
}

function toggleZen(ctx: JournalCtx, force?: boolean): void {
  const next =
    typeof force === 'boolean' ? force : ctx.els.root.dataset.zen !== 'true'
  ctx.els.root.dataset.zen = String(next)
  ctx.els.zenBtn?.setAttribute('aria-pressed', String(next))
  shellToast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
}

function switchIndexCtx(ctx: JournalCtx, tab: string): void {
  ctx.els.root.querySelectorAll<HTMLElement>('[data-idx-ctx]').forEach((btn) => {
    if (btn.dataset.idxCtx === tab) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  })

  if (ctx.els.subQueue) {
    ctx.els.subQueue.hidden = tab !== 'queue'
  }

  if (ctx.els.subHighlights) {
    ctx.els.subHighlights.hidden = tab !== 'highlights'
  }
}

function switchArticleCtx(ctx: JournalCtx, tab: string): void {
  ctx.els.root.querySelectorAll<HTMLElement>('[data-art-ctx]').forEach((btn) => {
    if (btn.dataset.artCtx === tab) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  })

  if (ctx.els.subOutline) {
    ctx.els.subOutline.hidden = tab !== 'outline'
  }

  if (ctx.els.subNotes) {
    ctx.els.subNotes.hidden = tab !== 'notes'
  }
}

function renderQueue(ctx: JournalCtx): void {
  const { queueListEl, queueTotalTime } = ctx.els
  if (!queueListEl) {
    return
  }

  const savedEssays = ctx.state.essays.filter((e) =>
    ctx.state.savedSet.has(e.id)
  )
  queueListEl.innerHTML = ''

  if (savedEssays.length === 0) {
    queueListEl.innerHTML =
      '<p class="note-empty">Save essays to build your reading queue.</p>'

    if (queueTotalTime) {
      queueTotalTime.textContent = '0 min'
    }

    return
  }

  let totalLeft = 0
  savedEssays.forEach((essay) => {
    const pct = Math.round(ctx.state.progressMap[essay.id] ?? 0)
    const left =
      pct >= 100 ? 0 : Math.max(1, Math.ceil(essay.readMin * (1 - pct / 100)))
    totalLeft += left

    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'q-item'
    btn.innerHTML = `<strong>${escapeHtml(essay.title)}</strong><span>${escapeHtml(essay.category)} · ${pct >= 100 ? 'Finished' : `${left} min left`}</span>`
    btn.addEventListener('click', () => openEssay(ctx, essay.id))
    queueListEl.appendChild(btn)
  })

  if (queueTotalTime) {
    queueTotalTime.textContent = `${totalLeft} min`
  }
}

function syncSavedUI(ctx: JournalCtx): void {
  ctx.els.root
    .querySelectorAll<HTMLElement>('[data-action="save-essay"]')
    .forEach((btn) => {
      const id = btn.dataset.essayId ?? ''
      const isSaved = ctx.state.savedSet.has(id)
      btn.setAttribute('aria-pressed', String(isSaved))
      const svg = btn.querySelector('svg')

      if (svg) {
        svg.setAttribute('fill', isSaved ? 'currentColor' : 'none')
      }
    })

  ctx.els.root.querySelectorAll<HTMLElement>('[data-essay-id]').forEach((el) => {
    const id = el.dataset.essayId ?? ''
    el.dataset.saved = String(ctx.state.savedSet.has(id))
  })

  if (ctx.els.articleSaveBtn) {
    const curSaved = ctx.state.savedSet.has(ctx.state.activeEssayId)
    ctx.els.articleSaveBtn.setAttribute('aria-pressed', String(curSaved))
    const svg = ctx.els.articleSaveBtn.querySelector('svg')

    if (svg) {
      svg.setAttribute('fill', curSaved ? 'currentColor' : 'none')
    }
  }

  renderQueue(ctx)
}

function applyIndexFilters(ctx: JournalCtx): void {
  const query = ctx.state.searchTerm.trim().toLowerCase()
  const cards: HTMLElement[] = []

  if (ctx.els.featuredCard) {
    cards.push(ctx.els.featuredCard)
  }

  ctx.els.essayListEl
    ?.querySelectorAll<HTMLElement>('.essay-row')
    .forEach((row) => cards.push(row))

  let visible = 0
  cards.forEach((card) => {
    const id = card.dataset.essayId ?? ''
    const cat = card.dataset.category ?? ''
    const tags = (card.dataset.tags ?? '').toLowerCase().split(WS_RE)
    const matchTab =
      ctx.state.activeFilter === 'all' ||
      (ctx.state.activeFilter === 'saved'
        ? ctx.state.savedSet.has(id)
        : cat === ctx.state.activeFilter)
    const matchTag =
      !ctx.state.activeTag || tags.includes(ctx.state.activeTag.toLowerCase())
    const matchSearch =
      !query || (card.textContent ?? '').toLowerCase().includes(query)
    const show = matchTab && matchTag && matchSearch
    card.hidden = !show

    if (show) {
      visible += 1
    }
  })

  if (ctx.els.essayCountLabel) {
    ctx.els.essayCountLabel.textContent = `${visible} ${visible === 1 ? 'essay' : 'essays'}`
  }

  if (ctx.els.indexEmpty) {
    ctx.els.indexEmpty.hidden = visible > 0
  }

  if (ctx.els.activeFilterBar && ctx.els.activeFilterLabel) {
    if (ctx.state.activeTag || query) {
      ctx.els.activeFilterBar.hidden = false
      ctx.els.activeFilterLabel.textContent = ctx.state.activeTag
        ? `#${ctx.state.activeTag}`
        : `"${ctx.state.searchTerm}"`
    } else {
      ctx.els.activeFilterBar.hidden = true
    }
  }

  ctx.els.root
    .querySelectorAll<HTMLElement>('[data-index-filter]')
    .forEach((btn) => {
      if (btn.dataset.indexFilter === ctx.state.activeFilter) {
        btn.dataset.active = 'true'
      } else {
        delete btn.dataset.active
      }
    })

  ctx.els.root
    .querySelectorAll<HTMLElement>('[data-filter-tag]')
    .forEach((btn) => {
      if (btn.dataset.filterTag === ctx.state.activeTag) {
        btn.dataset.active = 'true'
      } else {
        delete btn.dataset.active
      }
    })

  requestAnimationFrame(() => moveTabGlider(ctx))
}

function toggleSave(ctx: JournalCtx, id: string): void {
  if (!id) {
    return
  }

  if (ctx.state.savedSet.has(id)) {
    ctx.state.savedSet.delete(id)
    shellToast('Removed from queue')
  } else {
    ctx.state.savedSet.add(id)
    shellToast('Saved to reading queue')
  }

  saveStorage(STORAGE_SAVED, JSON.stringify([...ctx.state.savedSet]))
  syncSavedUI(ctx)

  if (ctx.state.activeFilter === 'saved') {
    applyIndexFilters(ctx)
  }
}

function scrollToParagraph(ctx: JournalCtx, pId: string): void {
  const pEl = ctx.els.essayBody?.querySelector<HTMLElement>(
    `.hl-p[data-p-id="${pId}"]`
  )
  if (!pEl) {
    return
  }

  pEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
  pEl.classList.add('flash')
  window.setTimeout(() => pEl.classList.remove('flash'), 1400)
  closeDrawer(ctx)
}

function removeNote(ctx: JournalCtx, essayId: string, pId: string): void {
  const list = ctx.state.notesMap[essayId] ?? []
  ctx.state.notesMap[essayId] = list.filter((n) => n.pId !== pId)
  saveStorage(STORAGE_NOTES, JSON.stringify(ctx.state.notesMap))
  renderNotesUI(ctx)
  shellToast('Highlight removed')
}

function renderNotesUI(ctx: JournalCtx): void {
  const curNotes = ctx.state.notesMap[ctx.state.activeEssayId] ?? []
  const { articleNotesList, globalNotesList, essayBody } = ctx.els

  if (articleNotesList) {
    articleNotesList.innerHTML = ''

    if (curNotes.length === 0) {
      articleNotesList.innerHTML =
        '<p class="note-empty">No highlights on this essay yet.</p>'
    } else {
      curNotes.forEach((note) => {
        const card = document.createElement('div')
        card.className = 'note-card'
        card.innerHTML = `<button type="button" class="nc-jump"><p>“${escapeHtml(note.text)}”</p><span>Jump to passage</span></button><button type="button" class="nc-del" aria-label="Remove highlight">×</button>`
        card
          .querySelector('.nc-jump')
          ?.addEventListener('click', () => scrollToParagraph(ctx, note.pId))
        card
          .querySelector('.nc-del')
          ?.addEventListener('click', () =>
            removeNote(ctx, ctx.state.activeEssayId, note.pId)
          )
        articleNotesList.appendChild(card)
      })
    }
  }

  if (globalNotesList) {
    globalNotesList.innerHTML = ''
    const allNotes: Array<SavedNote & { essayId: string; essayTitle: string }> =
      []
    Object.keys(ctx.state.notesMap).forEach((essayId) => {
      const essay = ctx.state.essays.find((x) => x.id === essayId)
      const list = ctx.state.notesMap[essayId] ?? []
      list.forEach((note) => {
        allNotes.push({
          ...note,
          essayId,
          essayTitle: essay ? essay.title : essayId
        })
      })
    })

    if (allNotes.length === 0) {
      globalNotesList.innerHTML =
        '<p class="note-empty">Highlights you save while reading will collect here.</p>'
    } else {
      allNotes.forEach((note) => {
        const card = document.createElement('div')
        card.className = 'note-card'
        card.innerHTML = `<button type="button" class="nc-jump"><p>“${escapeHtml(note.text)}”</p><span>${escapeHtml(note.essayTitle)}</span></button><button type="button" class="nc-del" aria-label="Remove highlight">×</button>`
        card
          .querySelector('.nc-jump')
          ?.addEventListener('click', () =>
            openEssay(ctx, note.essayId, note.pId)
          )
        card
          .querySelector('.nc-del')
          ?.addEventListener('click', () =>
            removeNote(ctx, note.essayId, note.pId)
          )
        globalNotesList.appendChild(card)
      })
    }
  }

  essayBody?.querySelectorAll<HTMLElement>('.hl-p').forEach((pEl) => {
    const saved = curNotes.some((n) => n.pId === pEl.dataset.pId)
    pEl.classList.toggle('is-highlighted', saved)
    const btn = pEl.querySelector('.hl-btn')

    if (btn) {
      btn.textContent = saved ? 'Saved' : 'Highlight'
    }
  })
}

function toggleHighlight(ctx: JournalCtx, pEl: HTMLElement | null): void {
  const pId = pEl?.dataset.pId
  if (!pEl || !pId) {
    return
  }

  const list = ctx.state.notesMap[ctx.state.activeEssayId] ?? []

  if (list.some((n) => n.pId === pId)) {
    removeNote(ctx, ctx.state.activeEssayId, pId)
    return
  }

  const clone = pEl.cloneNode(true) as HTMLElement
  clone.querySelectorAll('.hl-btn, .fn-ref').forEach((el) => el.remove())
  const cleanText = (clone.textContent ?? '')
    .replace(WS_RE, ' ')
    .trim()
    .slice(0, 170)

  ctx.state.notesMap[ctx.state.activeEssayId] = [...list, { pId, text: cleanText }]
  saveStorage(STORAGE_NOTES, JSON.stringify(ctx.state.notesMap))
  renderNotesUI(ctx)
  shellToast('Highlight saved')
}

function buildResponses(ctx: JournalCtx, essay: Essay): void {
  if (!ctx.els.respList) {
    return
  }

  const list = essay.responses

  if (ctx.els.respCount) {
    ctx.els.respCount.textContent = String(list.length)
  }

  ctx.els.respList.innerHTML = list
    .map(
      (r) =>
        `<div class="resp-row"><img src="${escapeHtml(r.avatar)}" alt="" class="${r.illus ? 'avatar xs is-illus' : 'avatar xs'}" /><div><div class="rr-head"><strong>${escapeHtml(r.author)}</strong><time>${escapeHtml(r.time)}</time></div><p>${escapeHtml(r.text)}</p></div></div>`
    )
    .join('')
}

function renderEssay(ctx: JournalCtx, essay: Essay): void {
  const author = AUTHORS[essay.authorId] ?? AUTHORS.maya
  const { els } = ctx

  if (els.abCat) {
    els.abCat.textContent = essay.category
  }

  if (els.abLiveTitle) {
    els.abLiveTitle.textContent = essay.title
  }

  if (els.artCat) {
    els.artCat.textContent = essay.category
  }

  if (els.artDate) {
    els.artDate.textContent = essay.date
  }

  if (els.artReadTime) {
    els.artReadTime.textContent = `${essay.readMin} min read`
  }

  if (els.artTitle) {
    els.artTitle.textContent = essay.title
  }

  if (els.artSummary) {
    els.artSummary.textContent = essay.summary
  }

  if (els.artAvatar) {
    els.artAvatar.src = author.avatar
    els.artAvatar.alt = author.name
    els.artAvatar.className = author.illus ? 'avatar sm is-illus' : 'avatar sm'
  }

  if (els.artAuthorName) {
    els.artAuthorName.textContent = author.name
  }

  if (els.artAuthorRole) {
    els.artAuthorRole.textContent = author.role
  }

  if (els.artHeroImg) {
    els.artHeroImg.src = essay.image
    els.artHeroImg.alt = essay.title
  }

  if (els.artHeroCap) {
    els.artHeroCap.textContent = essay.cap
  }

  if (els.artTldr) {
    els.artTldr.innerHTML = essay.tldr
      .map((item) => `<li>${inlineMd(item)}</li>`)
      .join('')
  }

  if (els.essayBody) {
    let html = ''
    essay.sections.forEach((sec) => {
      html += `<h2 id="jn-${escapeHtml(sec.id)}">${escapeHtml(sec.heading)}</h2>`
      sec.paragraphs.forEach((p) => {
        const fn = p.fn
          ? `<a href="#jn-fn-${escapeHtml(p.fn)}" class="fn-ref" data-fn="${escapeHtml(p.fn)}">${escapeHtml(p.fn)}</a>`
          : ''
        html += `<p class="hl-p" data-p-id="${escapeHtml(p.id)}">${inlineMd(p.text)}${fn}<button type="button" class="hl-btn" data-action="highlight" title="Save highlight">Highlight</button></p>`
      })

      if (sec.quote) {
        html += `<blockquote class="pull-quote">${escapeHtml(sec.quote)}</blockquote>`
      }

      if (sec.code) {
        html += `<div class="code-wrap"><div class="code-top"><span>${escapeHtml(sec.codeFile ?? 'snippet.css')}</span><button type="button" class="copy-code-btn">Copy</button></div><pre><code data-lang="css">${escapeHtml(sec.code)}</code></pre></div>`
      }
    })

    if (essay.footnotes.length > 0) {
      html += `<ol class="footnotes" id="jn-art-footnotes">${essay.footnotes.map((f, i) => `<li id="jn-fn-${i + 1}">${escapeHtml(f)}</li>`).join('')}</ol>`
    }

    els.essayBody.innerHTML = html
    els.essayBody.querySelectorAll('pre code').forEach(highlightCss)
  }

  if (els.tocList) {
    els.tocList.innerHTML = ''
    essay.sections.forEach((sec, idx) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'toc-link'
      btn.dataset.targetId = `jn-${sec.id}`

      if (idx === 0) {
        btn.dataset.active = 'true'
      }

      btn.textContent = sec.heading
      btn.addEventListener('click', () => {
        const target = els.essayBody?.querySelector(`#jn-${sec.id}`)
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        closeDrawer(ctx)
      })
      els.tocList?.appendChild(btn)
    })
  }

  const idx = ctx.state.essays.findIndex((x) => x.id === essay.id)
  const prev = idx > 0 ? ctx.state.essays[idx - 1] : null
  const next =
    idx >= 0 && idx < ctx.state.essays.length - 1
      ? ctx.state.essays[idx + 1]
      : null

  if (els.prevEssayBtn && els.prevEssayTitle) {
    els.prevEssayBtn.disabled = !prev
    els.prevEssayTitle.textContent = prev ? prev.title : 'Start of archive'
    els.prevEssayBtn.dataset.jumpId = prev ? prev.id : ''
  }

  if (els.nextEssayBtn && els.nextEssayTitle) {
    els.nextEssayBtn.disabled = !next
    els.nextEssayTitle.textContent = next ? next.title : 'End of archive'
    els.nextEssayBtn.dataset.jumpId = next ? next.id : ''
  }

  const savedPct = Math.round(ctx.state.progressMap[essay.id] ?? 0)

  if (els.resumeBanner) {
    const showResume = savedPct >= 8 && savedPct < 96
    els.resumeBanner.hidden = !showResume

    if (showResume && els.resumeText) {
      els.resumeText.textContent = `You left off at ${savedPct}%.`
    }
  }

  buildResponses(ctx, essay)
  renderNotesUI(ctx)
}

function updateArticleScrollUI(ctx: JournalCtx): void {
  const { articleScroll, viewArticle, readProgress, etaPct, etaMin } = ctx.els
  if (viewArticle?.hidden || !articleScroll) {
    return
  }

  const essay = ctx.state.essays.find((x) => x.id === ctx.state.activeEssayId)
  const maxScroll = Math.max(
    1,
    articleScroll.scrollHeight - articleScroll.clientHeight
  )
  const ratio = Math.min(1, Math.max(0, articleScroll.scrollTop / maxScroll))
  const pct = ratio > 0.96 ? 100 : Math.round(ratio * 100)

  if (readProgress) {
    readProgress.style.transform = `scaleX(${ratio})`
    readProgress.style.opacity = articleScroll.scrollTop > 16 ? '0.7' : '0'
  }

  if (etaPct) {
    etaPct.textContent = `${pct}% complete`
  }

  if (etaMin && essay) {
    const left =
      pct >= 100 ? 0 : Math.max(1, Math.ceil(essay.readMin * (1 - pct / 100)))
    etaMin.textContent = pct >= 100 ? 'Finished' : `${left} min left`
  }

  const prevPct = ctx.state.progressMap[ctx.state.activeEssayId] ?? 0

  if (pct > prevPct || (pct >= 100 && prevPct < 100)) {
    ctx.state.progressMap[ctx.state.activeEssayId] = pct
    saveStorage(STORAGE_PROGRESS, JSON.stringify(ctx.state.progressMap))
  }

  const headings = Array.from(
    ctx.els.essayBody?.querySelectorAll<HTMLElement>('h2') ?? []
  )
  let currentId = headings[0]?.id ?? ''
  const scrollRef = articleScroll.scrollTop + 96
  headings.forEach((heading) => {
    if (heading.offsetTop <= scrollRef) {
      currentId = heading.id
    }
  })
  ctx.els.tocList?.querySelectorAll<HTMLElement>('.toc-link').forEach((link) => {
    if (link.dataset.targetId === currentId) {
      link.dataset.active = 'true'
    } else {
      delete link.dataset.active
    }
  })
}

function bindHeaderObserver(ctx: JournalCtx): void {
  ctx.state.headerObserver?.disconnect()
  const { essayHeader, articleScroll, articleBar } = ctx.els

  if (!essayHeader || !articleScroll || !('IntersectionObserver' in window)) {
    return
  }

  ctx.state.headerObserver = new IntersectionObserver(
    ([entry]) => {
      if (articleBar && entry) {
        articleBar.dataset.scrolled = entry.isIntersecting ? 'false' : 'true'
      }
    },
    { root: articleScroll, threshold: 0.1 }
  )
  ctx.state.headerObserver.observe(essayHeader)
}

function openEssay(ctx: JournalCtx, id: string, focusPId?: string): void {
  const essay = ctx.state.essays.find((x) => x.id === id)
  if (!essay) {
    return
  }

  const { els } = ctx

  if (els.viewIndex && !els.viewIndex.hidden && els.indexScroll) {
    ctx.state.indexScrollTop = els.indexScroll.scrollTop
  }

  ctx.state.activeEssayId = id
  els.root.dataset.view = 'article'

  if (els.viewIndex) {
    els.viewIndex.hidden = true
  }

  if (els.viewArticle) {
    els.viewArticle.hidden = false
  }

  if (els.ctxIndexTabs) {
    els.ctxIndexTabs.hidden = true
  }

  if (els.ctxArticleTabs) {
    els.ctxArticleTabs.hidden = false
  }

  if (els.ctxIndexPanel) {
    els.ctxIndexPanel.hidden = true
  }

  if (els.ctxArticlePanel) {
    els.ctxArticlePanel.hidden = false
  }

  switchArticleCtx(ctx, 'outline')
  renderEssay(ctx, essay)
  syncSavedUI(ctx)

  if (els.articleBar) {
    els.articleBar.dataset.scrolled = 'false'
  }

  els.articleScroll?.scrollTo({ top: 0, behavior: 'instant' })
  closeTypePopover(ctx)
  closeDrawer(ctx)

  requestAnimationFrame(() => {
    bindHeaderObserver(ctx)
    updateArticleScrollUI(ctx)

    if (focusPId) {
      scrollToParagraph(ctx, focusPId)
    }
  })
}

function goToIndex(ctx: JournalCtx): void {
  const { els } = ctx
  closeTypePopover(ctx)
  closeDrawer(ctx)

  if (els.root.dataset.zen === 'true') {
    toggleZen(ctx, false)
  }

  els.root.dataset.view = 'index'

  if (els.viewArticle) {
    els.viewArticle.hidden = true
  }

  if (els.viewIndex) {
    els.viewIndex.hidden = false
  }

  if (els.ctxArticleTabs) {
    els.ctxArticleTabs.hidden = true
  }

  if (els.ctxIndexTabs) {
    els.ctxIndexTabs.hidden = false
  }

  if (els.ctxArticlePanel) {
    els.ctxArticlePanel.hidden = true
  }

  if (els.ctxIndexPanel) {
    els.ctxIndexPanel.hidden = false
  }

  syncProgressUI(ctx)
  renderQueue(ctx)
  renderNotesUI(ctx)

  requestAnimationFrame(() => {
    moveTabGlider(ctx)
    els.indexScroll?.scrollTo({
      top: ctx.state.indexScrollTop,
      behavior: 'instant'
    })
  })
}

function postResponse(ctx: JournalCtx): void {
  const raw = ctx.els.respInput?.value.trim() ?? ''
  if (!raw || !ctx.els.respInput) {
    return
  }

  const essay = ctx.state.essays.find((x) => x.id === ctx.state.activeEssayId)
  if (!essay) {
    return
  }

  essay.responses.push({
    author: AUTHORS.nina.name,
    avatar: AUTHORS.nina.avatar,
    time: 'Just now',
    text: raw
  })
  ctx.els.respInput.value = ''
  buildResponses(ctx, essay)
  shellToast('Response posted')
}

function openDraftModal(ctx: JournalCtx): void {
  closeTypePopover(ctx)

  if (!ctx.els.draftModal) {
    return
  }

  ctx.els.draftModal.hidden = false

  if (ctx.els.ndTitle) {
    ctx.els.ndTitle.value = ''
  }

  if (ctx.els.ndTags) {
    ctx.els.ndTags.value = ''
  }

  if (ctx.els.ndBody) {
    ctx.els.ndBody.value = ''
  }

  ctx.els.ndTitle?.focus()
}

function closeDraftModal(ctx: JournalCtx): void {
  if (ctx.els.draftModal) {
    ctx.els.draftModal.hidden = true
  }
}

function submitDraft(ctx: JournalCtx): void {
  const title = ctx.els.ndTitle?.value.trim() ?? ''
  const body = ctx.els.ndBody?.value.trim() ?? ''
  if (!title || !body) {
    return
  }

  const id = `e-${ctx.state.draftSeq}`
  ctx.state.draftSeq += 1
  const cat = ctx.els.ndCat?.value ?? 'Design'
  const tags = (ctx.els.ndTags?.value ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase().replace(HASH_PREFIX_RE, ''))
    .filter(Boolean)
  const paras = body.split(PARA_SPLIT_RE).filter(Boolean)
  const firstPara = paras[0] ?? body
  const summary =
    firstPara.slice(0, 148) + (firstPara.length > 148 ? '…' : '')
  const readMin = Math.max(1, Math.ceil(body.split(WS_RE).length / 180))

  const newEssay: Essay = {
    id,
    title,
    summary,
    category: cat,
    authorId: 'nina',
    date: 'Dec 20, 2026',
    readMin,
    image: PHOTOS.room,
    cap: 'New draft published locally in Journal.',
    tags,
    initialProgress: 0,
    tldr: [summary],
    sections: [
      {
        id: 'sec-1',
        heading: 'Draft notes',
        paragraphs: paras.map((text, i) => ({ id: `p${i + 1}`, text }))
      }
    ],
    footnotes: [],
    responses: []
  }

  ctx.state.essays.unshift(newEssay)
  ctx.state.progressMap[id] = 0

  const row = document.createElement('article')
  row.className = 'essay-row'
  row.dataset.essayId = id
  row.dataset.category = cat
  row.dataset.tags = tags.join(' ')
  row.dataset.saved = 'false'
  row.innerHTML = `<button type="button" class="er-thumb" data-open-essay="${id}"><img src="${PHOTOS.room}" alt="${escapeHtml(title)}" /></button><div class="er-body"><div class="er-top"><span class="cat-text">${escapeHtml(cat)}</span><span class="dot" aria-hidden="true">·</span><time>Dec 20, 2026</time><span class="dot" aria-hidden="true">·</span><span>${readMin} min</span></div><h3><button type="button" data-open-essay="${id}">${escapeHtml(title)}</button></h3><p>${escapeHtml(summary)}</p><div class="er-foot"><div class="author-inline"><img src="${AUTHORS.nina.avatar}" alt="" class="avatar xs" /><span>${escapeHtml(AUTHORS.nina.name)}</span></div><div class="er-actions"><span class="prog-chip" data-progress-label="${id}" hidden></span><button type="button" class="save-icon" data-action="save-essay" data-essay-id="${id}" aria-pressed="false" aria-label="Save ${escapeHtml(title)}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg></button></div></div><div class="mini-progress" data-progress-wrap="${id}" aria-hidden="true" hidden><i data-progress-bar="${id}" style="width: 0%"></i></div></div>`
  ctx.els.essayListEl?.prepend(row)

  closeDraftModal(ctx)
  applyIndexFilters(ctx)
  openEssay(ctx, id)
  shellToast('Draft published')
}

function getCommands(ctx: JournalCtx): PaletteCommand[] {
  const isSerif = ctx.els.root.dataset.readerFont === 'serif'
  const isZen = ctx.els.root.dataset.zen === 'true'

  return [
    ...ctx.state.essays.map((e) => ({
      label: e.title,
      meta: e.category,
      run: () => openEssay(ctx, e.id)
    })),
    {
      label: 'All essays index',
      meta: 'View',
      run: () => goToIndex(ctx)
    },
    {
      label: 'New essay draft',
      meta: 'N',
      run: () => openDraftModal(ctx)
    },
    {
      label: isSerif ? 'Font: Sans' : 'Font: Serif',
      meta: 'A',
      run: () => applyTypePref(ctx, 'font', isSerif ? 'sans' : 'serif')
    },
    {
      label: isZen ? 'Exit focus mode' : 'Focus mode',
      meta: 'F',
      run: () => toggleZen(ctx)
    },
    {
      label: 'Play / Pause music',
      meta: 'Audio',
      run: () => {
        document.dispatchEvent(new CustomEvent('player:toggle'))
      }
    },
    {
      label: 'Next track',
      meta: 'Audio',
      run: () => {
        document.dispatchEvent(new CustomEvent('player:next'))
      }
    },
    {
      label: 'Change theme',
      meta: 'Appearance',
      run: () => {
        document.getElementById('tp-panel')?.togglePopover?.()
      }
    }
  ]
}

function closePalette(ctx: JournalCtx): void {
  if (ctx.els.palette) {
    ctx.els.palette.hidden = true
  }
}

function renderPalette(ctx: JournalCtx): void {
  const { palInput, palList } = ctx.els
  if (!palInput || !palList) {
    return
  }

  const query = palInput.value.trim().toLowerCase()
  const filtered = getCommands(ctx).filter(
    (cmd) =>
      !query ||
      cmd.label.toLowerCase().includes(query) ||
      cmd.meta.toLowerCase().includes(query)
  )
  ctx.state.palIdx = Math.min(ctx.state.palIdx, Math.max(0, filtered.length - 1))
  palList.innerHTML = ''

  filtered.forEach((cmd, i) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'pal-item'

    if (i === ctx.state.palIdx) {
      btn.dataset.selected = 'true'
    }

    btn.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    btn.addEventListener('click', () => {
      closePalette(ctx)
      cmd.run()
    })
    palList.appendChild(btn)
  })
}

function openPalette(ctx: JournalCtx): void {
  closeTypePopover(ctx)

  if (!ctx.els.palette || !ctx.els.palInput) {
    return
  }

  ctx.els.palette.hidden = false
  ctx.els.palInput.value = ''
  ctx.state.palIdx = 0
  renderPalette(ctx)
  ctx.els.palInput.focus()
}

function togglePalette(ctx: JournalCtx): void {
  if (ctx.els.palette?.hidden) {
    openPalette(ctx)
  } else {
    closePalette(ctx)
  }
}

function collectEls(root: HTMLElement): JournalEls {
  return {
    root,
    viewIndex: root.querySelector('#jn-view-index'),
    viewArticle: root.querySelector('#jn-view-article'),
    indexTabsEl: root.querySelector('#jn-index-tabs'),
    tabGlider: root.querySelector('#jn-tab-glider'),
    indexScroll: root.querySelector('#jn-index-scroll'),
    featuredCard: root.querySelector('#jn-featured-card'),
    essayListEl: root.querySelector('#jn-essay-list'),
    essayCountLabel: root.querySelector('#jn-essay-count-label'),
    indexEmpty: root.querySelector('#jn-index-empty'),
    activeFilterBar: root.querySelector('#jn-active-filter-bar'),
    activeFilterLabel: root.querySelector('#jn-active-filter-label'),
    indexSearchInput: root.querySelector('#jn-index-search-input'),
    articleBar: root.querySelector('#jn-article-bar'),
    articleScroll: root.querySelector('#jn-article-scroll'),
    essayHeader: root.querySelector('#jn-essay-header'),
    readProgress: root.querySelector('#jn-read-progress'),
    abCat: root.querySelector('#jn-ab-cat'),
    abLiveTitle: root.querySelector('#jn-ab-live-title'),
    artCat: root.querySelector('#jn-art-cat'),
    artDate: root.querySelector('#jn-art-date'),
    artReadTime: root.querySelector('#jn-art-read-time'),
    artTitle: root.querySelector('#jn-art-title'),
    artSummary: root.querySelector('#jn-art-summary'),
    artAvatar: root.querySelector('#jn-art-avatar'),
    artAuthorName: root.querySelector('#jn-art-author-name'),
    artAuthorRole: root.querySelector('#jn-art-author-role'),
    artHeroImg: root.querySelector('#jn-art-hero-img'),
    artHeroCap: root.querySelector('#jn-art-hero-cap'),
    artTldr: root.querySelector('#jn-art-tldr'),
    essayBody: root.querySelector('#jn-essay-body'),
    resumeBanner: root.querySelector('#jn-resume-banner'),
    resumeText: root.querySelector('#jn-resume-text'),
    articleSaveBtn: root.querySelector('#jn-article-save-btn'),
    prevEssayBtn: root.querySelector('#jn-prev-essay-btn'),
    prevEssayTitle: root.querySelector('#jn-prev-essay-title'),
    nextEssayBtn: root.querySelector('#jn-next-essay-btn'),
    nextEssayTitle: root.querySelector('#jn-next-essay-title'),
    respCount: root.querySelector('#jn-resp-count'),
    respInput: root.querySelector('#jn-resp-input'),
    respList: root.querySelector('#jn-resp-list'),
    contextPane: root.querySelector('#jn-context-pane'),
    ctxIndexTabs: root.querySelector('#jn-ctx-index-tabs'),
    ctxArticleTabs: root.querySelector('#jn-ctx-article-tabs'),
    ctxIndexPanel: root.querySelector('#jn-ctx-index-panel'),
    ctxArticlePanel: root.querySelector('#jn-ctx-article-panel'),
    subQueue: root.querySelector('#jn-sub-queue'),
    subHighlights: root.querySelector('#jn-sub-highlights'),
    subOutline: root.querySelector('#jn-sub-outline'),
    subNotes: root.querySelector('#jn-sub-notes'),
    queueListEl: root.querySelector('#jn-queue-list'),
    queueTotalTime: root.querySelector('#jn-queue-total-time'),
    globalNotesList: root.querySelector('#jn-global-notes-list'),
    articleNotesList: root.querySelector('#jn-article-notes-list'),
    tocList: root.querySelector('#jn-toc-list'),
    etaPct: root.querySelector('#jn-eta-pct'),
    etaMin: root.querySelector('#jn-eta-min'),
    typePopover: root.querySelector('#jn-type-popover'),
    typeTrigger: root.querySelector('#jn-type-trigger'),
    zenBtn: root.querySelector('#jn-zen-btn'),
    drawerScrim: root.querySelector('#jn-drawer-scrim'),
    lightbox: root.querySelector('#jn-lightbox'),
    lbImg: root.querySelector('#jn-lb-img'),
    lbCap: root.querySelector('#jn-lb-cap'),
    draftModal: root.querySelector('#jn-draft-modal'),
    draftForm: root.querySelector('#jn-draft-form'),
    ndTitle: root.querySelector('#jn-nd-title'),
    ndCat: root.querySelector('#jn-nd-cat'),
    ndTags: root.querySelector('#jn-nd-tags'),
    ndBody: root.querySelector('#jn-nd-body'),
    palette: root.querySelector('#jn-palette'),
    palInput: root.querySelector('#jn-palette-input'),
    palList: root.querySelector('#jn-palette-list')
  }
}

function createState(): JournalState {
  const essays = ESSAY_DATA.map((essay) => ({
    ...essay,
    tags: [...essay.tags],
    tldr: [...essay.tldr],
    footnotes: [...essay.footnotes],
    responses: essay.responses.map((r) => ({ ...r }))
  }))

  const savedRaw = loadJsonStorage<string[]>(STORAGE_SAVED)
  const savedSet = Array.isArray(savedRaw)
    ? new Set(savedRaw)
    : new Set(['e-1', 'e-2'])

  const progressMap: Record<string, number> = {}
  essays.forEach((essay) => {
    progressMap[essay.id] = essay.initialProgress
  })
  const progressRaw = loadJsonStorage<Record<string, number>>(STORAGE_PROGRESS)

  if (progressRaw && typeof progressRaw === 'object') {
    Object.assign(progressMap, progressRaw)
  }

  const notesRaw = loadJsonStorage<Record<string, SavedNote[]>>(STORAGE_NOTES)
  const notesMap =
    notesRaw && typeof notesRaw === 'object' ? notesRaw : {}

  return {
    essays,
    activeFilter: 'all',
    activeTag: '',
    searchTerm: '',
    activeEssayId: essays[0].id,
    indexScrollTop: 0,
    draftSeq: 6,
    palIdx: 0,
    savedSet,
    progressMap,
    notesMap,
    headerObserver: null,
    resizeObserver: null,
    scrollRaf: null,
    controller: new AbortController()
  }
}

function bindEvents(ctx: JournalCtx): void {
  const { els, state } = ctx
  const { signal } = state.controller

  els.articleScroll?.addEventListener(
    'scroll',
    () => {
      if (state.scrollRaf !== null) {
        return
      }

      state.scrollRaf = requestAnimationFrame(() => {
        state.scrollRaf = null
        updateArticleScrollUI(ctx)
      })
    },
    { passive: true, signal }
  )

  els.root
    .querySelector('#jn-resume-jump-btn')
    ?.addEventListener(
      'click',
      () => {
        if (!els.articleScroll) {
          return
        }

        const pct = (state.progressMap[state.activeEssayId] ?? 0) / 100
        const maxScroll = Math.max(
          1,
          els.articleScroll.scrollHeight - els.articleScroll.clientHeight
        )
        els.articleScroll.scrollTo({ top: maxScroll * pct, behavior: 'smooth' })

        if (els.resumeBanner) {
          els.resumeBanner.hidden = true
        }
      },
      { signal }
    )

  els.root
    .querySelector('#jn-resume-dismiss-btn')
    ?.addEventListener(
      'click',
      () => {
        if (els.resumeBanner) {
          els.resumeBanner.hidden = true
        }
      },
      { signal }
    )

  els.prevEssayBtn?.addEventListener(
    'click',
    () => {
      const jumpId = els.prevEssayBtn?.dataset.jumpId

      if (jumpId) {
        openEssay(ctx, jumpId)
      }
    },
    { signal }
  )

  els.nextEssayBtn?.addEventListener(
    'click',
    () => {
      const jumpId = els.nextEssayBtn?.dataset.jumpId

      if (jumpId) {
        openEssay(ctx, jumpId)
      }
    },
    { signal }
  )

  els.root
    .querySelector('#jn-resp-send-btn')
    ?.addEventListener('click', () => postResponse(ctx), { signal })

  els.respInput?.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        postResponse(ctx)
      }
    },
    { signal }
  )

  els.essayBody?.addEventListener(
    'click',
    async (e) => {
      const target = e.target instanceof Element ? e.target : null
      if (!target) {
        return
      }

      const hlBtn = target.closest('[data-action="highlight"]')

      if (hlBtn) {
        toggleHighlight(ctx, hlBtn.closest<HTMLElement>('.hl-p'))
        return
      }

      const fnLink = target.closest<HTMLElement>('.fn-ref')

      if (fnLink) {
        e.preventDefault()
        const li = els.essayBody?.querySelector(
          `#jn-fn-${fnLink.dataset.fn ?? ''}`
        )

        if (li) {
          li.scrollIntoView({ behavior: 'smooth', block: 'center' })
          li.classList.add('flash')
          window.setTimeout(() => li.classList.remove('flash'), 1400)
        }

        return
      }

      const copyBtn = target.closest<HTMLButtonElement>('.copy-code-btn')

      if (copyBtn) {
        const code =
          copyBtn.closest('.code-wrap')?.querySelector('code')?.textContent ??
          ''

        try {
          await navigator.clipboard.writeText(code)
        } catch {
          // WHY: Clipboard writes can be blocked in non-HTTPS or sandboxed frames.
        }

        copyBtn.textContent = 'Copied'
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy'
        }, 1400)
      }
    },
    { signal }
  )

  els.root.addEventListener(
    'click',
    (e) => {
      const target = e.target instanceof Element ? e.target : null
      if (!target) {
        return
      }

      const openBtn = target.closest<HTMLElement>('[data-open-essay]')

      if (openBtn?.dataset.openEssay) {
        openEssay(ctx, openBtn.dataset.openEssay)
        return
      }

      const saveBtn = target.closest<HTMLElement>('[data-action="save-essay"]')

      if (saveBtn?.dataset.essayId) {
        toggleSave(ctx, saveBtn.dataset.essayId)
        return
      }

      const tagBtn = target.closest<HTMLElement>('[data-filter-tag]')

      if (tagBtn) {
        const next = tagBtn.dataset.filterTag ?? ''
        state.activeTag = state.activeTag === next ? '' : next
        applyIndexFilters(ctx)
        closeDrawer(ctx)
      }
    },
    { signal }
  )

  els.root
    .querySelectorAll('[data-action="go-index"]')
    .forEach((btn) =>
      btn.addEventListener('click', () => goToIndex(ctx), { signal })
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-index-filter]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => {
          state.activeFilter = btn.dataset.indexFilter ?? 'all'
          applyIndexFilters(ctx)
        },
        { signal }
      )
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-set-layout]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => setLayout(ctx, btn.dataset.setLayout ?? 'list'),
        { signal }
      )
    )

  els.root
    .querySelector('#jn-clear-filter-btn')
    ?.addEventListener(
      'click',
      () => {
        state.activeTag = ''
        state.searchTerm = ''

        if (els.indexSearchInput) {
          els.indexSearchInput.value = ''
        }

        applyIndexFilters(ctx)
      },
      { signal }
    )

  els.indexSearchInput?.addEventListener(
    'input',
    () => {
      state.searchTerm = els.indexSearchInput?.value ?? ''

      if (els.root.dataset.view === 'article') {
        goToIndex(ctx)
      }

      applyIndexFilters(ctx)
    },
    { signal }
  )

  els.articleSaveBtn?.addEventListener(
    'click',
    () => toggleSave(ctx, state.activeEssayId),
    { signal }
  )

  els.root
    .querySelector('#jn-copy-article-link')
    ?.addEventListener(
      'click',
      async () => {
        try {
          await navigator.clipboard.writeText(
            `${location.origin}${location.pathname}#${state.activeEssayId}`
          )
        } catch {
          // WHY: Clipboard writes can be blocked in non-HTTPS or sandboxed frames.
        }

        shellToast('Article link copied')
      },
      { signal }
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-idx-ctx]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => switchIndexCtx(ctx, btn.dataset.idxCtx ?? 'queue'),
        { signal }
      )
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-art-ctx]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => switchArticleCtx(ctx, btn.dataset.artCtx ?? 'outline'),
        { signal }
      )
    )

  els.root
    .querySelectorAll('[data-action="open-ctx"]')
    .forEach((btn) =>
      btn.addEventListener('click', () => openDrawer(ctx), { signal })
    )

  els.root
    .querySelector('#jn-close-ctx-btn')
    ?.addEventListener('click', () => closeDrawer(ctx), { signal })

  els.drawerScrim?.addEventListener('click', () => closeDrawer(ctx), { signal })

  els.zenBtn?.addEventListener('click', () => toggleZen(ctx), { signal })

  els.typeTrigger?.addEventListener(
    'click',
    (e) => {
      e.stopPropagation()
      toggleTypePopover(ctx)
    },
    { signal }
  )

  els.typePopover?.addEventListener('click', (e) => e.stopPropagation(), {
    signal
  })

  els.root
    .querySelectorAll<HTMLElement>('[data-set-font]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => applyTypePref(ctx, 'font', btn.dataset.setFont ?? 'sans'),
        { signal }
      )
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-set-size]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => applyTypePref(ctx, 'size', btn.dataset.setSize ?? 'md'),
        { signal }
      )
    )

  els.root
    .querySelectorAll<HTMLElement>('[data-set-width]')
    .forEach((btn) =>
      btn.addEventListener(
        'click',
        () => applyTypePref(ctx, 'width', btn.dataset.setWidth ?? 'normal'),
        { signal }
      )
    )

  els.root
    .querySelector('#jn-art-hero-btn')
    ?.addEventListener(
      'click',
      () => {
        if (!els.artHeroImg || !els.lightbox || !els.lbImg) {
          return
        }

        els.lbImg.src = els.artHeroImg.src

        if (els.lbCap) {
          els.lbCap.textContent = els.artHeroCap?.textContent ?? ''
        }

        els.lightbox.hidden = false
      },
      { signal }
    )

  els.root
    .querySelector('#jn-lb-close')
    ?.addEventListener(
      'click',
      () => {
        if (els.lightbox) {
          els.lightbox.hidden = true
        }
      },
      { signal }
    )

  els.lightbox?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.lightbox && els.lightbox) {
        els.lightbox.hidden = true
      }
    },
    { signal }
  )

  els.root
    .querySelectorAll('[data-action="new-draft"]')
    .forEach((btn) =>
      btn.addEventListener('click', () => openDraftModal(ctx), { signal })
    )

  els.root
    .querySelectorAll('[data-action="close-draft"]')
    .forEach((btn) =>
      btn.addEventListener('click', () => closeDraftModal(ctx), { signal })
    )

  els.draftModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.draftModal) {
        closeDraftModal(ctx)
      }
    },
    { signal }
  )

  els.draftForm?.addEventListener(
    'submit',
    (e) => {
      e.preventDefault()
      submitDraft(ctx)
    },
    { signal }
  )

  els.palette?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.palette) {
        closePalette(ctx)
      }
    },
    { signal }
  )

  els.palInput?.addEventListener(
    'input',
    () => {
      state.palIdx = 0
      renderPalette(ctx)
    },
    { signal }
  )

  els.palInput?.addEventListener(
    'keydown',
    (e) => {
      const items = Array.from(
        els.palList?.querySelectorAll<HTMLButtonElement>('.pal-item') ?? []
      )

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        state.palIdx = (state.palIdx + 1) % Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        state.palIdx =
          (state.palIdx - 1 + Math.max(1, items.length)) %
          Math.max(1, items.length)
        renderPalette(ctx)
      } else if (e.key === 'Enter' && items[state.palIdx]) {
        e.preventDefault()
        items[state.palIdx].click()
      }
    },
    { signal }
  )

  document.addEventListener(
    'click',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }

      if (els.typePopover && !els.typePopover.hidden) {
        closeTypePopover(ctx)
      }
    },
    { signal }
  )

  document.addEventListener(
    'rail:search',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }

      togglePalette(ctx)
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (e) => {
      if (cleanupIfDetached(ctx)) {
        return
      }

      const target = e.target as HTMLElement | null
      const tag = target?.tagName ?? ''
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        togglePalette(ctx)
        return
      }

      if (e.key === 'Escape') {
        if (els.lightbox && !els.lightbox.hidden) {
          els.lightbox.hidden = true
          return
        }

        if (els.palette && !els.palette.hidden) {
          closePalette(ctx)
          return
        }

        if (els.draftModal && !els.draftModal.hidden) {
          closeDraftModal(ctx)
          return
        }

        if (els.typePopover && !els.typePopover.hidden) {
          closeTypePopover(ctx)
          return
        }

        if (els.contextPane?.dataset.drawer === 'true') {
          closeDrawer(ctx)
          return
        }

        if (els.root.dataset.zen === 'true') {
          toggleZen(ctx, false)
        }

        return
      }

      if (
        typing ||
        (els.palette && !els.palette.hidden) ||
        (els.draftModal && !els.draftModal.hidden)
      ) {
        return
      }

      const key = e.key.toLowerCase()

      if (key === 'a' && els.root.dataset.view === 'article') {
        e.preventDefault()
        toggleTypePopover(ctx)
      } else if (key === 'b' && els.root.dataset.view === 'article') {
        toggleSave(ctx, state.activeEssayId)
      } else if (key === 'f') {
        e.preventDefault()
        toggleZen(ctx)
      } else if (key === 'n') {
        e.preventDefault()
        openDraftModal(ctx)
      }
    },
    { signal }
  )

  window.addEventListener(
    'resize',
    () => {
      if (cleanupIfDetached(ctx)) {
        return
      }

      moveTabGlider(ctx)

      if (
        window.innerWidth > 1040 &&
        els.contextPane?.dataset.drawer === 'true'
      ) {
        closeDrawer(ctx)
      }
    },
    { passive: true, signal }
  )

  window.navigation?.addEventListener(
    'navigatesuccess',
    () => {
      cleanupIfDetached(ctx)
    },
    { signal }
  )

  window.addEventListener(
    'popstate',
    () => {
      cleanupIfDetached(ctx)
    },
    { signal }
  )
}

function initJournal(): void {
  const root = document.getElementById('journal')
  if (!root || root.dataset.wired === 'true') {
    return
  }

  root.dataset.wired = 'true'
  const ctx: JournalCtx = {
    els: collectEls(root),
    state: createState()
  }

  ctx.els.root.querySelectorAll('pre code').forEach(highlightCss)

  applyTypePref(ctx, 'font', loadStorage('tempo_journal_font_v1') ?? 'sans')
  applyTypePref(ctx, 'size', loadStorage('tempo_journal_size_v1') ?? 'md')
  applyTypePref(ctx, 'width', loadStorage('tempo_journal_width_v1') ?? 'normal')
  const savedLayout = loadStorage(STORAGE_LAYOUT)

  if (savedLayout === 'grid' || savedLayout === 'list') {
    setLayout(ctx, savedLayout, true)
  }

  if (ctx.els.indexTabsEl && 'ResizeObserver' in window) {
    ctx.state.resizeObserver = new ResizeObserver(() => moveTabGlider(ctx))
    ctx.state.resizeObserver.observe(ctx.els.indexTabsEl)
  }

  bindEvents(ctx)
  syncProgressUI(ctx)
  syncSavedUI(ctx)
  renderNotesUI(ctx)
  applyIndexFilters(ctx)
  requestAnimationFrame(() => requestAnimationFrame(() => moveTabGlider(ctx)))
}

function bootJournal(): void {
  if (!navBound) {
    navBound = true
    window.navigation?.addEventListener('navigatesuccess', initJournal)
    window.addEventListener('popstate', initJournal)
  }

  initJournal()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootJournal, { once: true })
} else {
  bootJournal()
}

export {}
