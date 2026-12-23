const SAVED_KEY = 'tempo_saved_v3'
const LIST_WIDTH = 288
const COLUMN_PADDING = 56
const COLUMN_MIN_WIDTH = 460
const COLUMN_MAX_WIDTH = 710
const DESKTOP_BREAKPOINT = 1080
const SWAP_DELAY_MS = 135
const FLASH_DURATION_MS = 1400
const COPY_RESET_MS = 1500

const ESCAPE_RE = /[&<>"']/g
const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}
const CSS_TOKEN_RE =
  /(@[a-z-]+)|(--[a-z0-9-]+|[a-z-]+(?=\s*:))|\b(calc|var|none|auto|grid|rgba)\b/gi
const LINE_SPLIT_RE = /\r?\n/
const PARAGRAPH_SPLIT_RE = /\r?\n\s*\r?\n/
const INLINE_CODE_RE = /`([^`]+)`/g
const BOLD_RE = /\*\*([^*]+)\*\*/g
const ITALIC_RE = /\*([^*]+)\*/g

const AVATARS = {
  maya: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  daniel:
    'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  hana: 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
  claire:
    'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  tomas:
    'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
  nina: 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
} as const

interface ThreadReplyData {
  name: string
  handle: string
  avatar: string
  illus?: boolean
  time: string
  votes: number
  solved?: boolean
  text: string
  codeFile?: string
  code?: string
}

interface ThreadData {
  num: string
  title: string
  meta: string
  solved: boolean
  op: {
    name: string
    handle: string
    avatar: string
    illus?: boolean
    time: string
    votes: number
    paragraphs: string[]
    codeFile?: string
    code?: string
  }
  replies: ThreadReplyData[]
}

interface ThreadSnapshot {
  num: string
  title: string
  meta: string
  opHtml: string
  repliesHtml: string
  solved: boolean
}

interface PaletteCommand {
  label: string
  meta: string
  run: () => void
}

interface ForumElements {
  root: HTMLElement
  listPane: HTMLElement | null
  paneBar: HTMLElement | null
  drawerScrim: HTMLElement | null
  queueGlider: HTMLElement | null
  listTabsEl: HTMLElement | null
  tabGlider: HTMLElement | null
  readingColumn: HTMLElement | null
  threadScroll: HTMLElement | null
  threadHead: HTMLElement | null
  readProgress: HTMLElement | null
  paneCrumb: HTMLElement | null
  paneLiveTitle: HTMLElement | null
  paneStatus: HTMLElement | null
  jumpSolBtn: HTMLElement | null
  zenBtn: HTMLElement | null
  bookmarkBtn: HTMLElement | null
  titleEl: HTMLElement | null
  metaEl: HTMLElement | null
  opEl: HTMLElement | null
  repliesContainer: HTMLElement | null
  repliesLabel: HTMLElement | null
  replyInput: HTMLTextAreaElement | null
  replyPreview: HTMLElement | null
  filterInput: HTMLInputElement | null
  ntModal: HTMLElement | null
  ntForm: HTMLFormElement | null
  ntTitle: HTMLInputElement | null
  ntBody: HTMLTextAreaElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface ForumState {
  activeThreadId: string
  listFilter: string
  searchTerm: string
  allCollapsed: boolean
  maxScroll: number
  scrollRaf: number
  palIdx: number
  threadSeq: number
  activeInlineComposer: HTMLElement | null
  savedSet: Set<string>
  snapshots: Record<string, ThreadSnapshot>
  extraThreads: Record<string, ThreadData>
}

const INITIAL_EXTRA_THREADS: Record<string, ThreadData> = {
  't-1494': {
    num: '#1494',
    title: 'Keeping sidebar focus transitions locked to 120Hz',
    meta: '3 replies · 1.8k views · Updated 28m ago',
    solved: false,
    op: {
      name: 'Daniel Okafor',
      handle: '@dokafor',
      avatar: AVATARS.daniel,
      time: 'Dec 20 · 09:40 AM',
      votes: 92,
      paragraphs: [
        'Transitioning `grid-template-columns` forces the browser to reflow every line of prose on every animation frame during a sidebar toggle.',
        'Keeping the reading pane full-bleed and gliding the column with `transform: translate3d()` keeps frame times well under 2ms.'
      ]
    },
    replies: [
      {
        name: 'Maya Lin',
        handle: '@mayalin',
        avatar: AVATARS.maya,
        time: '10:02 AM',
        votes: 31,
        text: 'Pairing it with `ResizeObserver` keeps the reading column dead-center at every screen width.'
      },
      {
        name: 'Tomas Lind',
        handle: '@tlind',
        avatar: AVATARS.tomas,
        illus: true,
        time: '10:15 AM',
        votes: 18,
        text: 'Zero jitter on integrated laptop GPUs now.'
      },
      {
        name: 'Claire Moreau',
        handle: '@cmoreau',
        avatar: AVATARS.claire,
        time: '10:34 AM',
        votes: 12,
        text: 'And using `padding-left` inside the top toolbar keeps badges from ever clipping off the edge.'
      }
    ]
  },
  't-1491': {
    num: '#1491',
    title: 'Clean hanging reply trees without opaque patch boxes',
    meta: '2 replies · 940 views · Updated 1h ago',
    solved: true,
    op: {
      name: 'Tomas Lind',
      handle: '@tlind',
      avatar: AVATARS.tomas,
      illus: true,
      time: 'Dec 20 · 08:50 AM',
      votes: 74,
      paragraphs: [
        'Drawing a single full-height trunk line and covering the bottom tail with an opaque patch box breaks whenever themes change opacity. Letting each non-last sibling draw its own tangent rail fixes it cleanly.'
      ],
      codeFile: 'thread-lines.css',
      code: '.comment-children > .comment-node {\n  &:first-child > .branch-elbow { top: -18px; height: 35px; }\n  &:not(:last-child) > .sibling-trunk { top: 5px; bottom: -18px; }\n  &:last-child > .sibling-trunk { display: none; }\n}'
    },
    replies: [
      {
        name: 'Hana Sato',
        handle: '@hsato',
        avatar: AVATARS.hana,
        illus: true,
        time: '09:12 AM',
        votes: 29,
        solved: true,
        text: 'Starting the sibling trunk at `top: 5px` hits the curve tangent with zero alpha doubling.'
      },
      {
        name: 'Daniel Okafor',
        handle: '@dokafor',
        avatar: AVATARS.daniel,
        time: '09:28 AM',
        votes: 14,
        text: 'And `:last-child` handles live inline replies automatically with zero extra JS.'
      }
    ]
  },
  't-1488': {
    num: '#1488',
    title: 'Matching code-well polarity inside light themes',
    meta: '2 replies · 1.2k views · Updated 3h ago',
    solved: false,
    op: {
      name: 'Hana Sato',
      handle: '@hsato',
      avatar: AVATARS.hana,
      illus: true,
      time: 'Dec 19 · 11:20 PM',
      votes: 63,
      paragraphs: [
        'Leaving dark code blocks inside Pure White or Cream paper themes punches heavy black rectangles right through your reading rhythm.',
        'Swapping `--code-bg`, `--code-bar`, and syntax token tokens per theme ties every snippet seamlessly into the surrounding page.'
      ]
    },
    replies: [
      {
        name: 'Claire Moreau',
        handle: '@cmoreau',
        avatar: AVATARS.claire,
        time: '11:44 PM',
        votes: 21,
        text: 'Pure White with `#f5f5f7` code wells reads like a clean print manual.'
      },
      {
        name: 'Maya Lin',
        handle: '@mayalin',
        avatar: AVATARS.maya,
        time: '12:05 AM',
        votes: 17,
        text: 'Huge polish win across all four light themes.'
      }
    ]
  },
  't-1483': {
    num: '#1483',
    title: 'Testing ivory and pure white contrast on matte monitors',
    meta: '2 replies · 810 views · Updated 6h ago',
    solved: true,
    op: {
      name: 'Claire Moreau',
      handle: '@cmoreau',
      avatar: AVATARS.claire,
      time: 'Dec 19 · 07:10 PM',
      votes: 55,
      paragraphs: [
        'Warm light themes turn muddy on matte office panels if muted text creeps too light. Keeping secondary and muted inks disciplined keeps every level crisp even at lower brightness.'
      ]
    },
    replies: [
      {
        name: 'Maya Lin',
        handle: '@mayalin',
        avatar: AVATARS.maya,
        time: '07:42 PM',
        votes: 24,
        solved: true,
        text: 'Confirmed — separating the outer tray by a clear value step keeps Cream feeling crisp instead of washed out.'
      },
      {
        name: 'Tomas Lind',
        handle: '@tlind',
        avatar: AVATARS.tomas,
        illus: true,
        time: '08:05 PM',
        votes: 9,
        text: 'Daytime readability jumped immediately.'
      }
    ]
  }
}

const FILTER_TITLES: Record<string, string> = {
  all: 'Color & Craft',
  unread: 'Unread',
  solved: 'Solved',
  saved: 'Saved'
}

const UPVOTE_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>'

const MINUS_PLUS_SVG =
  '<span class="spine-pill" aria-hidden="true"><svg class="ic-minus" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 6h7"/></svg><svg class="ic-plus" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2.5v7M2.5 6h7"/></svg></span>'

function escapeHtml(value: string): string {
  return String(value).replace(
    ESCAPE_RE,
    (ch) => ESCAPE_MAP[ch] ?? ch
  )
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function loadSavedSet(): Set<string> {
  try {
    const stored = JSON.parse(
      localStorage.getItem(SAVED_KEY) || 'null'
    )

    if (Array.isArray(stored)) {
      return new Set(
        stored.filter(
          (item): item is string => typeof item === 'string'
        )
      )
    }
  } catch {
    return new Set(['t-1496', 't-1488'])
  }

  return new Set(['t-1496', 't-1488'])
}

function persistSaved(savedSet: Set<string>): void {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...savedSet]))
  } catch {
    return
  }
}

function highlightCss(codeEl: Element): void {
  if (
    !(codeEl instanceof HTMLElement) ||
    codeEl.dataset.hl === 'true'
  ) {
    return
  }

  codeEl.dataset.hl = 'true'
  const src = codeEl.textContent || ''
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
  codeEl.innerHTML = out
}

function renderInlineMarkdown(text: string): string {
  return escapeHtml(text)
    .replace(INLINE_CODE_RE, '<code>$1</code>')
    .replace(BOLD_RE, '<strong>$1</strong>')
    .replace(ITALIC_RE, '<em>$1</em>')
}

function renderMd(raw: string): string {
  const out: string[] = []

  for (const line of raw.split(LINE_SPLIT_RE)) {
    const trimmed = line.trim()

    if (!trimmed) {
      continue
    }

    const html = renderInlineMarkdown(trimmed)

    out.push(
      trimmed.startsWith('> ')
        ? `<blockquote>${html.slice(5)}</blockquote>`
        : `<p>${html}</p>`
    )
  }

  return out.join('') || '<p><em>Nothing to preview yet.</em></p>'
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const { tagName } = target

  return (
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    tagName === 'SELECT' ||
    target.isContentEditable
  )
}

function getElements(root: HTMLElement): ForumElements {
  return {
    root,
    listPane: root.querySelector('#list-pane'),
    paneBar: root.querySelector('#pane-bar'),
    drawerScrim: root.querySelector('#drawer-scrim'),
    queueGlider: root.querySelector('#queue-glider'),
    listTabsEl: root.querySelector('#list-tabs'),
    tabGlider: root.querySelector('#tab-glider'),
    readingColumn: root.querySelector('#reading-column'),
    threadScroll: root.querySelector('#thread-scroll'),
    threadHead: root.querySelector('#thread-head'),
    readProgress: root.querySelector('#read-progress'),
    paneCrumb: root.querySelector('#pane-crumb'),
    paneLiveTitle: root.querySelector('#pane-live-title'),
    paneStatus: root.querySelector('#pane-status'),
    jumpSolBtn: root.querySelector('#jump-solution-btn'),
    zenBtn: root.querySelector('#zen-btn'),
    bookmarkBtn: root.querySelector('#bookmark-btn'),
    titleEl: root.querySelector('#thread-title'),
    metaEl: root.querySelector('#thread-meta'),
    opEl: root.querySelector('#thread-op'),
    repliesContainer: root.querySelector('#replies-container'),
    repliesLabel: root.querySelector('#replies-label'),
    replyInput: root.querySelector('#reply-input'),
    replyPreview: root.querySelector('#reply-preview'),
    filterInput: root.querySelector('#thread-filter-input'),
    ntModal: root.querySelector('#new-thread-modal'),
    ntForm: root.querySelector('#new-thread-form'),
    ntTitle: root.querySelector('#nt-title'),
    ntBody: root.querySelector('#nt-body'),
    palette: root.querySelector('#palette'),
    palInput: root.querySelector('#palette-input'),
    palList: root.querySelector('#palette-list')
  }
}

function moveQueueGlider(els: ForumElements, state: ForumState): void {
  if (!els.queueGlider) {
    return
  }

  const activeRow = els.root.querySelector<HTMLElement>(
    `.queue-row[data-thread-id="${state.activeThreadId}"]`
  )

  if (!activeRow || activeRow.hidden) {
    els.queueGlider.style.opacity = '0'

    return
  }

  els.queueGlider.style.opacity = '1'
  els.queueGlider.style.transform = `translate3d(0, ${activeRow.offsetTop}px, 0)`
  els.queueGlider.style.height = `${activeRow.offsetHeight}px`
}

function moveTabGlider(els: ForumElements): void {
  if (!els.tabGlider || !els.listTabsEl) {
    return
  }

  const activeTab = els.listTabsEl.querySelector<HTMLElement>(
    '.lt-btn[data-active="true"]'
  )

  if (!activeTab || activeTab.offsetWidth === 0) {
    return
  }

  els.tabGlider.style.width = `${activeTab.offsetWidth}px`
  els.tabGlider.style.transform = `translate3d(${activeTab.offsetLeft - 3}px, 0, 0)`
}

function updateScrollUI(els: ForumElements, state: ForumState): void {
  if (!els.threadScroll || !els.readProgress) {
    return
  }

  const ratio =
    state.maxScroll > 1
      ? Math.min(
          1,
          Math.max(0, els.threadScroll.scrollTop / state.maxScroll)
        )
      : 0

  els.readProgress.style.transform = `scaleX(${ratio})`
  els.readProgress.style.opacity =
    els.threadScroll.scrollTop > 20 && state.maxScroll > 80
      ? '0.55'
      : '0'
}

function refreshGeometry(
  els: ForumElements,
  state: ForumState
): void {
  if (window.innerWidth > DESKTOP_BREAKPOINT) {
    const winW = els.root.clientWidth
    const colW = Math.min(
      COLUMN_MAX_WIDTH,
      Math.max(COLUMN_MIN_WIDTH, winW - LIST_WIDTH - COLUMN_PADDING)
    )
    const safeShift = Math.round(
      LIST_WIDTH + (winW - LIST_WIDTH) / 2 - winW / 2
    )

    els.root.style.setProperty('--col-shift', `${safeShift}px`)

    if (els.readingColumn) {
      els.readingColumn.style.maxWidth = `${colW}px`
    }
  } else {
    els.root.style.setProperty('--col-shift', '0px')

    if (els.readingColumn) {
      els.readingColumn.style.maxWidth = ''
    }
  }

  if (els.threadScroll) {
    state.maxScroll = Math.max(
      1,
      els.threadScroll.scrollHeight - els.threadScroll.clientHeight
    )
  }

  moveQueueGlider(els, state)
  moveTabGlider(els)
  updateScrollUI(els, state)
}

function refreshReplyCounts(
  els: ForumElements,
  state: ForumState
): void {
  if (!els.repliesContainer) {
    return
  }

  const total =
    els.repliesContainer.querySelectorAll('.comment-node').length

  if (els.repliesLabel) {
    els.repliesLabel.textContent = `${total} ${total === 1 ? 'reply' : 'replies'}`
  }

  const rowBadge = els.root.querySelector(
    `[data-reply-count="${state.activeThreadId}"]`
  )

  if (rowBadge) {
    rowBadge.textContent = String(total)
  }

  for (const node of els.repliesContainer.querySelectorAll(
    '.comment-node.has-children'
  )) {
    const descendants = node.querySelectorAll(
      '.comment-children .comment-node'
    ).length
    const word = descendants === 1 ? 'reply' : 'replies'
    const inlineBtn = node.querySelector(
      ':scope > .comment-row .collapse-inline'
    )
    const stubTxt = node.querySelector(
      ':scope > .comment-row .stub-text'
    )

    if (inlineBtn) {
      inlineBtn.textContent = `Hide ${descendants} ${word}`
    }

    if (stubTxt) {
      stubTxt.textContent = `Show ${descendants} ${word}`
    }
  }
}

function syncBookmarkUI(els: ForumElements, state: ForumState): void {
  const isSaved = state.savedSet.has(state.activeThreadId)

  if (els.bookmarkBtn) {
    els.bookmarkBtn.setAttribute('aria-pressed', String(isSaved))
    const svg = els.bookmarkBtn.querySelector('svg')

    if (svg) {
      svg.setAttribute('fill', isSaved ? 'currentColor' : 'none')
    }
  }

  for (const row of els.root.querySelectorAll<HTMLElement>(
    '.queue-row'
  )) {
    const threadId = row.dataset.threadId || ''
    const saved = state.savedSet.has(threadId)

    row.dataset.saved = String(saved)
    const flags = row.querySelector('.qr-flags')
    const existing = flags?.querySelector('.qr-dot.saved')

    if (saved && !existing && flags) {
      const dot = document.createElement('span')

      dot.className = 'qr-dot saved'
      dot.title = 'Saved'
      flags.appendChild(dot)
    } else if (!saved && existing) {
      existing.remove()
    }
  }
}

function applyListFilters(
  els: ForumElements,
  state: ForumState
): void {
  const query = state.searchTerm.trim().toLowerCase()
  let visible = 0

  for (const row of els.root.querySelectorAll<HTMLElement>(
    '.queue-row'
  )) {
    const matchTab =
      state.listFilter === 'all' ||
      (state.listFilter === 'unread' &&
        row.dataset.unread === 'true') ||
      (state.listFilter === 'solved' &&
        row.dataset.solved === 'true') ||
      (state.listFilter === 'saved' &&
        state.savedSet.has(row.dataset.threadId || ''))
    const titleText =
      row.querySelector('.qr-title')?.textContent?.toLowerCase() || ''
    const previewText =
      row.querySelector('.qr-preview')?.textContent?.toLowerCase() ||
      ''
    const show =
      matchTab &&
      (!query || titleText.includes(query) || previewText.includes(query))

    row.hidden = !show

    if (show) {
      visible += 1
    }
  }

  const headingEl = els.root.querySelector('#list-heading')
  const countEl = els.root.querySelector('#list-count')
  const emptyEl = els.root.querySelector<HTMLElement>('#list-empty')

  if (headingEl) {
    headingEl.textContent =
      FILTER_TITLES[state.listFilter] || 'Color & Craft'
  }

  if (countEl) {
    countEl.textContent = String(visible)
  }

  if (emptyEl) {
    emptyEl.hidden = visible > 0
  }

  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-list-filter]'
  )) {
    if (btn.dataset.listFilter === state.listFilter) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }

  requestAnimationFrame(() => {
    moveTabGlider(els)
    moveQueueGlider(els, state)
  })
}

function closeListDrawer(els: ForumElements): void {
  if (els.listPane) {
    delete els.listPane.dataset.open
  }

  if (els.drawerScrim) {
    els.drawerScrim.hidden = true
  }
}

function openListDrawer(els: ForumElements): void {
  if (els.listPane) {
    els.listPane.dataset.open = 'true'
  }

  if (els.drawerScrim) {
    els.drawerScrim.hidden = false
  }
}

function closeInlineComposer(state: ForumState): void {
  if (state.activeInlineComposer) {
    state.activeInlineComposer.remove()
    state.activeInlineComposer = null
  }
}

function setComposerMode(
  els: ForumElements,
  mode: 'write' | 'preview'
): void {
  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-comp-mode]'
  )) {
    if (btn.dataset.compMode === mode) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }

  if (!els.replyPreview || !els.replyInput) {
    return
  }

  if (mode === 'preview') {
    els.replyPreview.innerHTML = renderMd(els.replyInput.value)
    els.replyPreview.hidden = false
    els.replyInput.hidden = true
  } else {
    els.replyPreview.hidden = true
    els.replyInput.hidden = false
  }
}

function toggleZen(els: ForumElements, force?: boolean): void {
  const next =
    typeof force === 'boolean'
      ? force
      : els.root.dataset.zen !== 'true'

  els.root.dataset.zen = String(next)
  els.zenBtn?.setAttribute('aria-pressed', String(next))
  toast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
}

function jumpToSolution(els: ForumElements): void {
  const target = els.root.querySelector('#accepted-solution')

  if (!target) {
    toast('No accepted answer yet')

    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'center' })
  target.classList.add('flash')
  window.setTimeout(
    () => target.classList.remove('flash'),
    FLASH_DURATION_MS
  )
}

function buildCodeWrap(fileName: string, code: string): string {
  return `<div class="code-wrap"><div class="code-top"><span>${escapeHtml(fileName)}</span><button type="button" class="copy-code-btn">Copy</button></div><pre><code data-lang="css">${escapeHtml(code)}</code></pre></div>`
}

function buildTopReplyNode(reply: ThreadReplyData): string {
  const code = reply.code
    ? buildCodeWrap(reply.codeFile || 'snippet.css', reply.code)
    : ''
  const flag = reply.solved
    ? '<span class="accepted-flag"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>Accepted answer</span>'
    : ''
  const textHtml = escapeHtml(reply.text).replace(
    INLINE_CODE_RE,
    '<code>$1</code>'
  )

  return `<article class="comment-node ${reply.solved ? 'is-solution' : ''}" ${reply.solved ? 'id="accepted-solution"' : ''} data-collapsed="false"><div class="comment-row"><div class="comment-gutter"><img src="${reply.avatar}" alt="${escapeHtml(reply.name)}" class="avatar ${reply.illus ? 'is-illus' : ''}" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(reply.name)}</strong><span class="handle">${escapeHtml(reply.handle)}</span><time>${escapeHtml(reply.time)}</time>${flag}</div><div class="post-prose"><p>${textHtml}</p>${code}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="false">${UPVOTE_ICON}<span>${reply.votes}</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div></article>`
}

function buildChildHtml(
  authorName: string,
  handle: string,
  avatar: string,
  text: string
): string {
  return `<article class="comment-node is-child" data-collapsed="false"><button type="button" class="branch-elbow" data-action="toggle-collapse" aria-label="Collapse parent branch"></button><button type="button" class="sibling-trunk" data-action="toggle-collapse" aria-label="Collapse parent branch"></button><div class="comment-row"><div class="comment-gutter"><img src="${avatar}" alt="${escapeHtml(authorName)}" class="avatar sm" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(authorName)}</strong><span class="handle">${escapeHtml(handle)}</span><time>Just now</time></div><div class="post-prose">${renderMd(text)}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="true">${UPVOTE_ICON}<span>1</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div></article>`
}

function promoteToBranch(parentNode: HTMLElement): Element | null {
  if (parentNode.classList.contains('has-children')) {
    return parentNode.querySelector(
      ':scope > .children-collapse > .children-clip > .comment-children'
    )
  }

  parentNode.classList.add('has-children')
  parentNode.dataset.collapsed = 'false'

  const gutter = parentNode.querySelector(
    ':scope > .comment-row > .comment-gutter'
  )

  if (gutter && !gutter.querySelector('.spine-btn')) {
    const spine = document.createElement('button')

    spine.type = 'button'
    spine.className = 'spine-btn'
    spine.dataset.action = 'toggle-collapse'
    spine.setAttribute('aria-label', 'Toggle replies')
    spine.title = 'Click line to fold'
    spine.innerHTML = `${MINUS_PLUS_SVG}<span class="spine-segment" aria-hidden="true"></span>`
    gutter.appendChild(spine)
  }

  const actions = parentNode.querySelector(
    ':scope > .comment-row > .comment-body > .post-actions'
  )

  if (actions && !actions.querySelector('.collapse-inline')) {
    const hideBtn = document.createElement('button')

    hideBtn.type = 'button'
    hideBtn.className = 'collapse-inline'
    hideBtn.dataset.action = 'toggle-collapse'
    hideBtn.textContent = 'Hide 1 reply'
    actions.appendChild(hideBtn)
  }

  const body = parentNode.querySelector(
    ':scope > .comment-row > .comment-body'
  )

  if (body && !body.querySelector('.collapsed-stub')) {
    const stub = document.createElement('button')

    stub.type = 'button'
    stub.className = 'collapsed-stub'
    stub.dataset.action = 'toggle-collapse'
    stub.innerHTML =
      '<span class="stub-icon" aria-hidden="true">+</span><span class="stub-text">Show 1 reply</span>'
    body.appendChild(stub)
  }

  const wrap = document.createElement('div')

  wrap.className = 'children-collapse'
  wrap.innerHTML =
    '<div class="children-clip"><div class="comment-children"></div></div>'
  parentNode.appendChild(wrap)

  return wrap.querySelector('.comment-children')
}

function cleanupIfDetached(
  root: HTMLElement,
  controller: AbortController,
  resizeObserver: ResizeObserver,
  intersectionObserver: IntersectionObserver | undefined
): void {
  if (!root.isConnected) {
    controller.abort()
    resizeObserver.disconnect()
    intersectionObserver?.disconnect()
  }
}

function submitInlineReply(
  els: ForumElements,
  state: ForumState,
  targetNode: HTMLElement,
  textarea: HTMLTextAreaElement
): void {
  const value = textarea.value.trim()

  if (!value) {
    textarea.focus()

    return
  }

  const host = promoteToBranch(targetNode)

  if (!host) {
    return
  }

  targetNode.dataset.collapsed = 'false'
  const tmp = document.createElement('div')

  tmp.innerHTML = buildChildHtml(
    'Nina Alvarez',
    '@nalvarez',
    AVATARS.nina,
    value
  )
  const childEl = tmp.firstElementChild

  if (!childEl) {
    return
  }

  host.appendChild(childEl)
  closeInlineComposer(state)
  refreshReplyCounts(els, state)
  childEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
  toast('Reply added')
}

function openInlineComposer(
  els: ForumElements,
  state: ForumState,
  targetNode: HTMLElement
): void {
  closeInlineComposer(state)

  const body = targetNode.querySelector(
    ':scope > .comment-row > .comment-body'
  )

  if (!body) {
    return
  }

  const authorName =
    body.querySelector('.post-byline strong')?.textContent || 'reply'
  const box = document.createElement('div')

  box.className = 'inline-composer'
  box.innerHTML = `<textarea placeholder="Reply to ${escapeHtml(authorName)}…" aria-label="Inline reply"></textarea><div class="ic-foot"><span class="ic-hint">Ctrl/Cmd + Enter · Esc</span><div class="ic-btns"><button type="button" class="ic-cancel">Cancel</button><button type="button" class="ic-submit">Reply</button></div></div>`

  const actions = body.querySelector(':scope > .post-actions')

  if (actions) {
    actions.after(box)
  } else {
    body.appendChild(box)
  }

  state.activeInlineComposer = box
  const textarea = box.querySelector('textarea')

  if (!textarea) {
    return
  }

  textarea.focus()

  box
    .querySelector('.ic-cancel')
    ?.addEventListener('click', () => closeInlineComposer(state))
  box
    .querySelector('.ic-submit')
    ?.addEventListener('click', () =>
      submitInlineReply(els, state, targetNode, textarea)
    )
  textarea.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      submitInlineReply(els, state, targetNode, textarea)
    }

    if (event.key === 'Escape') {
      event.stopPropagation()
      closeInlineComposer(state)
    }
  })
}

function captureSnapshot(
  els: ForumElements,
  state: ForumState
): void {
  if (
    !els.paneCrumb ||
    !els.titleEl ||
    !els.metaEl ||
    !els.opEl ||
    !els.repliesContainer ||
    !els.paneStatus
  ) {
    return
  }

  state.snapshots[state.activeThreadId] = {
    num:
      els.paneCrumb.textContent?.split('·').pop()?.trim() || '#1496',
    title: els.titleEl.textContent || '',
    meta: els.metaEl.innerHTML,
    opHtml: els.opEl.innerHTML,
    repliesHtml: els.repliesContainer.innerHTML,
    solved: !els.paneStatus.hidden
  }
}

function renderThreadContent(
  els: ForumElements,
  state: ForumState,
  id: string
): void {
  const snapshot = state.snapshots[id]
  const extra = state.extraThreads[id]

  if (snapshot) {
    if (els.paneCrumb) {
      els.paneCrumb.textContent = `Color & Craft · ${snapshot.num}`
    }

    if (els.paneLiveTitle) {
      els.paneLiveTitle.textContent = snapshot.title
    }

    if (els.paneStatus) {
      els.paneStatus.hidden = !snapshot.solved
    }

    if (els.jumpSolBtn) {
      els.jumpSolBtn.hidden = !snapshot.solved
    }

    if (els.titleEl) {
      els.titleEl.textContent = snapshot.title
    }

    if (els.metaEl) {
      els.metaEl.innerHTML = snapshot.meta
    }

    if (els.opEl) {
      els.opEl.innerHTML = snapshot.opHtml
    }

    if (els.repliesContainer) {
      els.repliesContainer.innerHTML = snapshot.repliesHtml
    }
  } else if (extra) {
    if (els.paneCrumb) {
      els.paneCrumb.textContent = `Color & Craft · ${extra.num}`
    }

    if (els.paneLiveTitle) {
      els.paneLiveTitle.textContent = extra.title
    }

    if (els.paneStatus) {
      els.paneStatus.hidden = !extra.solved
    }

    if (els.jumpSolBtn) {
      els.jumpSolBtn.hidden = !extra.solved
    }

    if (els.titleEl) {
      els.titleEl.textContent = extra.title
    }

    if (els.metaEl) {
      els.metaEl.textContent = extra.meta
    }

    if (els.opEl) {
      const opCode = extra.op.code
        ? buildCodeWrap(
            extra.op.codeFile || 'snippet.css',
            extra.op.code
          )
        : ''
      const paragraphs = extra.op.paragraphs
        .map(
          (paragraph) =>
            `<p>${escapeHtml(paragraph).replace(INLINE_CODE_RE, '<code>$1</code>')}</p>`
        )
        .join('')

      els.opEl.innerHTML = `<div class="comment-row"><div class="comment-gutter"><img src="${extra.op.avatar}" alt="${escapeHtml(extra.op.name)}" class="avatar ${extra.op.illus ? 'is-illus' : ''}" /></div><div class="comment-body"><div class="post-byline"><strong>${escapeHtml(extra.op.name)}</strong><span class="role-tag">Author</span><span class="handle">${escapeHtml(extra.op.handle)}</span><time>${escapeHtml(extra.op.time)}</time></div><div class="post-prose">${paragraphs}${opCode}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="false">${UPVOTE_ICON}<span>${extra.op.votes}</span></button><button type="button" class="plain-act" data-action="reply-top">Reply</button></div></div></div>`
    }

    if (els.repliesContainer) {
      els.repliesContainer.innerHTML = extra.replies
        .map(buildTopReplyNode)
        .join('')
    }
  }

  for (const codeEl of els.readingColumn?.querySelectorAll(
    'pre code'
  ) ?? []) {
    highlightCss(codeEl)
  }

  refreshReplyCounts(els, state)

  if (els.paneBar) {
    els.paneBar.dataset.scrolled = 'false'
  }

  els.threadScroll?.scrollTo({
    top: 0,
    behavior: 'instant' as ScrollBehavior
  })

  if (els.threadScroll) {
    state.maxScroll = Math.max(
      1,
      els.threadScroll.scrollHeight - els.threadScroll.clientHeight
    )
  }

  updateScrollUI(els, state)

  if (els.readingColumn) {
    delete els.readingColumn.dataset.swapping
  }
}

function openThread(
  els: ForumElements,
  state: ForumState,
  id: string
): void {
  if (id === state.activeThreadId) {
    closeListDrawer(els)

    return
  }

  closeInlineComposer(state)
  captureSnapshot(els, state)
  state.activeThreadId = id

  for (const row of els.root.querySelectorAll<HTMLElement>(
    '.queue-row'
  )) {
    if (row.dataset.threadId === id) {
      row.dataset.active = 'true'
      row.dataset.unread = 'false'
      row.querySelector('.qr-dot.unread')?.remove()
    } else {
      delete row.dataset.active
    }
  }

  moveQueueGlider(els, state)
  syncBookmarkUI(els, state)

  if (els.readingColumn) {
    els.readingColumn.dataset.swapping = 'true'
  }

  window.setTimeout(
    () => renderThreadContent(els, state, id),
    SWAP_DELAY_MS
  )
  closeListDrawer(els)
}

function stepThread(
  els: ForumElements,
  state: ForumState,
  delta: number
): void {
  const visible = [
    ...els.root.querySelectorAll<HTMLElement>('.queue-row')
  ].filter((row) => !row.hidden)

  if (!visible.length) {
    return
  }

  const index = visible.findIndex(
    (row) => row.dataset.threadId === state.activeThreadId
  )
  const next =
    visible[(index + delta + visible.length) % visible.length]

  if (next?.dataset.threadId) {
    openThread(els, state, next.dataset.threadId)
  }
}

function postReply(els: ForumElements, state: ForumState): void {
  if (!els.replyInput || !els.repliesContainer) {
    return
  }

  const raw = els.replyInput.value.trim()

  if (!raw) {
    toast('Write a reply first')
    els.replyInput.focus()

    return
  }

  const node = document.createElement('article')

  node.className = 'comment-node'
  node.dataset.collapsed = 'false'
  node.innerHTML = `<div class="comment-row"><div class="comment-gutter"><img src="${AVATARS.nina}" alt="Nina Alvarez" class="avatar" /></div><div class="comment-body"><div class="post-byline"><strong>Nina Alvarez</strong><span class="handle">@nalvarez</span><time>Just now</time></div><div class="post-prose">${renderMd(raw)}</div><div class="post-actions"><button type="button" class="vote-btn" data-action="upvote" aria-pressed="true">${UPVOTE_ICON}<span>1</span></button><button type="button" class="plain-act" data-action="inline-reply">Reply</button></div></div></div>`
  els.repliesContainer.appendChild(node)
  els.replyInput.value = ''
  setComposerMode(els, 'write')
  refreshReplyCounts(els, state)
  node.scrollIntoView({ behavior: 'smooth', block: 'center' })
  toast('Reply posted')
}

function openNewThread(els: ForumElements): void {
  if (!els.ntModal || !els.ntTitle || !els.ntBody) {
    return
  }

  if (els.palette) {
    els.palette.hidden = true
  }

  els.ntModal.hidden = false
  els.ntTitle.value = ''
  els.ntBody.value = ''
  els.ntTitle.focus()
}

function closeNewThread(els: ForumElements): void {
  if (els.ntModal) {
    els.ntModal.hidden = true
  }
}

function closePalette(els: ForumElements): void {
  if (els.palette) {
    els.palette.hidden = true
  }
}

function getCommands(
  els: ForumElements,
  state: ForumState
): PaletteCommand[] {
  const threadCommands: PaletteCommand[] = [
    ...els.root.querySelectorAll<HTMLElement>('.queue-row')
  ].map((row) => ({
    label: row.querySelector('.qr-title')?.textContent || '',
    meta: row.querySelector('.qr-num')?.textContent || '',
    run: () => {
      if (row.dataset.threadId) {
        openThread(els, state, row.dataset.threadId)
      }
    }
  }))

  return [
    ...threadCommands,
    {
      label: 'New thread',
      meta: 'N',
      run: () => openNewThread(els)
    },
    {
      label:
        els.root.dataset.zen === 'true'
          ? 'Exit focus mode'
          : 'Focus mode',
      meta: 'F',
      run: () => toggleZen(els)
    },
    {
      label: 'Jump to accepted answer',
      meta: 'H',
      run: () => jumpToSolution(els)
    },
    {
      label: 'Play / Pause audio',
      meta: 'Space',
      run: () =>
        document.dispatchEvent(new CustomEvent('player:toggle'))
    },
    {
      label: 'Next track',
      meta: 'Audio',
      run: () =>
        document.dispatchEvent(new CustomEvent('player:next'))
    },
    {
      label: 'Appearance & themes',
      meta: 'T',
      run: () => {
        const panel = document.getElementById('tp-panel')

        if (panel && typeof panel.togglePopover === 'function') {
          panel.togglePopover()
        }
      }
    }
  ]
}

function renderPalette(els: ForumElements, state: ForumState): void {
  if (!els.palInput || !els.palList) {
    return
  }

  const query = els.palInput.value.trim().toLowerCase()
  const filtered = getCommands(els, state).filter(
    (cmd) => !query || cmd.label.toLowerCase().includes(query)
  )

  state.palIdx = Math.min(
    state.palIdx,
    Math.max(0, filtered.length - 1)
  )
  els.palList.innerHTML = ''

  for (const [index, cmd] of filtered.entries()) {
    const button = document.createElement('button')

    button.type = 'button'
    button.className = 'pal-item'

    if (index === state.palIdx) {
      button.dataset.selected = 'true'
    }

    button.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    button.addEventListener('click', () => {
      closePalette(els)
      cmd.run()
    })
    els.palList.appendChild(button)
  }
}

function openPalette(els: ForumElements, state: ForumState): void {
  if (!els.palette || !els.palInput) {
    return
  }

  closeNewThread(els)
  els.palette.hidden = false
  els.palInput.value = ''
  state.palIdx = 0
  renderPalette(els, state)
  els.palInput.focus()
}

function handleReadingClick(
  els: ForumElements,
  state: ForumState,
  event: Event
): void {
  const target = event.target

  if (!(target instanceof HTMLElement)) {
    return
  }

  const toggleBtn = target.closest<HTMLElement>(
    '[data-action="toggle-collapse"]'
  )

  if (toggleBtn) {
    const isLine =
      toggleBtn.classList.contains('branch-elbow') ||
      toggleBtn.classList.contains('sibling-trunk')
    const node = isLine
      ? toggleBtn
          .closest('.comment-children')
          ?.closest<HTMLElement>('.comment-node')
      : toggleBtn.closest<HTMLElement>('.comment-node')

    if (node) {
      node.dataset.collapsed = String(
        node.dataset.collapsed !== 'true'
      )
    }

    return
  }

  const inlineBtn = target.closest<HTMLElement>(
    '[data-action="inline-reply"]'
  )

  if (inlineBtn) {
    const node = inlineBtn.closest<HTMLElement>('.comment-node')

    if (node) {
      openInlineComposer(els, state, node)
    }

    return
  }

  if (target.closest('[data-action="reply-top"]') && els.replyInput) {
    closeInlineComposer(state)
    setComposerMode(els, 'write')
    els.replyInput.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
    els.replyInput.focus()

    return
  }

  const voteBtn =
    target.closest<HTMLElement>('[data-action="upvote"]') ||
    target.closest<HTMLElement>('.react-btn')

  if (voteBtn) {
    const pressed = voteBtn.getAttribute('aria-pressed') === 'true'
    const num = voteBtn.querySelector('span')

    voteBtn.setAttribute('aria-pressed', String(!pressed))

    if (num) {
      num.textContent = String(
        Number(num.textContent) + (pressed ? -1 : 1)
      )
    }

    return
  }

  const copyBtn = target.closest<HTMLElement>('.copy-code-btn')

  if (copyBtn) {
    const code =
      copyBtn.closest('.code-wrap')?.querySelector('code')
        ?.textContent || ''

    void navigator.clipboard.writeText(code).catch(() => undefined)
    copyBtn.textContent = 'Copied'
    window.setTimeout(() => {
      copyBtn.textContent = 'Copy'
    }, COPY_RESET_MS)
  }
}

export function initForum(): void {
  const root = document.getElementById('forum')

  if (!root || root.dataset.wired === 'true') {
    return
  }

  root.dataset.wired = 'true'

  const els = getElements(root)
  const controller = new AbortController()
  const { signal } = controller
  const state: ForumState = {
    activeThreadId: 't-1496',
    listFilter: 'all',
    searchTerm: '',
    allCollapsed: false,
    maxScroll: 1,
    scrollRaf: 0,
    palIdx: 0,
    threadSeq: 1497,
    activeInlineComposer: null,
    savedSet: loadSavedSet(),
    snapshots: {},
    extraThreads: { ...INITIAL_EXTRA_THREADS }
  }

  captureSnapshot(els, state)

  for (const codeEl of root.querySelectorAll('pre code')) {
    highlightCss(codeEl)
  }

  const resizeObserver = new ResizeObserver(() =>
    refreshGeometry(els, state)
  )

  resizeObserver.observe(root)

  if (els.readingColumn) {
    resizeObserver.observe(els.readingColumn)
  }

  let intersectionObserver: IntersectionObserver | undefined

  if (
    els.threadHead &&
    els.threadScroll &&
    'IntersectionObserver' in window
  ) {
    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        if (els.paneBar) {
          els.paneBar.dataset.scrolled = entry.isIntersecting
            ? 'false'
            : 'true'
        }
      },
      { root: els.threadScroll, threshold: 0.1 }
    )
    intersectionObserver.observe(els.threadHead)
  }

  window.addEventListener(
    'resize',
    () => refreshGeometry(els, state),
    { passive: true, signal }
  )

  window.navigation?.addEventListener(
    'navigatesuccess',
    () =>
      cleanupIfDetached(
        root,
        controller,
        resizeObserver,
        intersectionObserver
      ),
    { signal }
  )
  window.addEventListener(
    'popstate',
    () =>
      cleanupIfDetached(
        root,
        controller,
        resizeObserver,
        intersectionObserver
      ),
    { signal }
  )

  els.zenBtn?.addEventListener('click', () => toggleZen(els), {
    signal
  })

  els.threadScroll?.addEventListener(
    'scroll',
    () => {
      if (state.scrollRaf) {
        return
      }

      state.scrollRaf = requestAnimationFrame(() => {
        state.scrollRaf = 0
        updateScrollUI(els, state)
      })
    },
    { passive: true, signal }
  )

  els.readingColumn?.addEventListener(
    'click',
    (event) => handleReadingClick(els, state, event),
    { signal }
  )

  root
    .querySelector('[data-action="collapse-all"]')
    ?.addEventListener(
      'click',
      (event) => {
        state.allCollapsed = !state.allCollapsed

        for (const node of els.repliesContainer?.querySelectorAll<HTMLElement>(
          '.comment-node.has-children'
        ) ?? []) {
          node.dataset.collapsed = String(state.allCollapsed)
        }

        const button = event.currentTarget

        if (button instanceof HTMLElement) {
          button.textContent = state.allCollapsed
            ? 'Expand all'
            : 'Collapse all'
        }
      },
      { signal }
    )

  for (const row of root.querySelectorAll<HTMLElement>('.queue-row')) {
    row.addEventListener(
      'click',
      () => {
        if (row.dataset.threadId) {
          openThread(els, state, row.dataset.threadId)
        }
      },
      { signal }
    )
  }

  for (const btn of root.querySelectorAll<HTMLElement>(
    '[data-list-filter]'
  )) {
    btn.addEventListener(
      'click',
      () => {
        state.listFilter = btn.dataset.listFilter || 'all'
        applyListFilters(els, state)
      },
      { signal }
    )
  }

  els.filterInput?.addEventListener(
    'input',
    () => {
      state.searchTerm = els.filterInput?.value || ''
      applyListFilters(els, state)
    },
    { signal }
  )

  for (const btn of root.querySelectorAll<HTMLElement>(
    '.sort-chip[data-sort]'
  )) {
    btn.addEventListener(
      'click',
      () => {
        if (btn.dataset.active === 'true' || !els.repliesContainer) {
          return
        }

        for (const chip of root.querySelectorAll<HTMLElement>(
          '.sort-chip[data-sort]'
        )) {
          delete chip.dataset.active
        }

        btn.dataset.active = 'true'

        for (const child of [
          ...els.repliesContainer.children
        ].reverse()) {
          els.repliesContainer.appendChild(child)
        }
      },
      { signal }
    )
  }

  for (const btn of root.querySelectorAll<HTMLElement>(
    '[data-comp-mode]'
  )) {
    btn.addEventListener(
      'click',
      () =>
        setComposerMode(
          els,
          btn.dataset.compMode === 'preview' ? 'preview' : 'write'
        ),
      { signal }
    )
  }

  root
    .querySelector('#post-reply-btn')
    ?.addEventListener('click', () => postReply(els, state), {
      signal
    })

  els.replyInput?.addEventListener(
    'keydown',
    (event) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === 'Enter'
      ) {
        event.preventDefault()
        postReply(els, state)
      }
    },
    { signal }
  )

  els.jumpSolBtn?.addEventListener(
    'click',
    () => jumpToSolution(els),
    { signal }
  )

  for (const btn of root.querySelectorAll('[data-action="open-list"]')) {
    btn.addEventListener('click', () => openListDrawer(els), {
      signal
    })
  }

  for (const btn of root.querySelectorAll(
    '[data-action="close-list"]'
  )) {
    btn.addEventListener('click', () => closeListDrawer(els), {
      signal
    })
  }

  els.drawerScrim?.addEventListener(
    'click',
    () => closeListDrawer(els),
    { signal }
  )

  root.querySelector('#watch-btn')?.addEventListener(
    'click',
    (event) => {
      const btn = event.currentTarget

      if (!(btn instanceof HTMLElement)) {
        return
      }

      const next = btn.getAttribute('aria-pressed') !== 'true'

      btn.setAttribute('aria-pressed', String(next))
      toast(next ? 'Watching thread' : 'Stopped watching')
    },
    { signal }
  )

  els.bookmarkBtn?.addEventListener(
    'click',
    () => {
      if (state.savedSet.has(state.activeThreadId)) {
        state.savedSet.delete(state.activeThreadId)
        toast('Removed from Saved')
      } else {
        state.savedSet.add(state.activeThreadId)
        toast('Saved to reading queue')
      }

      persistSaved(state.savedSet)
      syncBookmarkUI(els, state)

      if (state.listFilter === 'saved') {
        applyListFilters(els, state)
      }
    },
    { signal }
  )

  root.querySelector('#copy-link-btn')?.addEventListener(
    'click',
    () => {
      void navigator.clipboard
        .writeText(
          `${location.origin}${location.pathname}#${state.activeThreadId}`
        )
        .catch(() => undefined)
      toast('Link copied')
    },
    { signal }
  )

  for (const btn of root.querySelectorAll(
    '[data-action="new-thread"]'
  )) {
    btn.addEventListener('click', () => openNewThread(els), {
      signal
    })
  }

  for (const btn of root.querySelectorAll(
    '[data-action="close-new-thread"]'
  )) {
    btn.addEventListener('click', () => closeNewThread(els), {
      signal
    })
  }

  els.ntModal?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.ntModal) {
        closeNewThread(els)
      }
    },
    { signal }
  )

  els.ntForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()

      const title = els.ntTitle?.value.trim() || ''
      const body = els.ntBody?.value.trim() || ''

      if (!title || !body || !els.queueGlider) {
        return
      }

      const id = `t-${state.threadSeq}`
      const num = `#${state.threadSeq}`

      state.threadSeq += 1
      state.extraThreads[id] = {
        num,
        title,
        meta: '0 replies · 1 view · Just now',
        solved: false,
        op: {
          name: 'Nina Alvarez',
          handle: '@nalvarez',
          avatar: AVATARS.nina,
          time: 'Just now',
          votes: 1,
          paragraphs: body.split(PARAGRAPH_SPLIT_RE).filter(Boolean)
        },
        replies: []
      }

      const row = document.createElement('button')

      row.type = 'button'
      row.className = 'queue-row'
      row.dataset.threadId = id
      row.dataset.solved = 'false'
      row.dataset.unread = 'false'
      row.dataset.saved = 'false'
      row.innerHTML = `<div class="qr-top"><span class="qr-num">${num}</span><span class="qr-flags"></span><time>now</time></div><strong class="qr-title">${escapeHtml(title)}</strong><p class="qr-preview">${escapeHtml(body.slice(0, 92))}</p><div class="qr-foot"><img src="${AVATARS.nina}" alt="" /><span>Nina Alvarez</span><span class="qr-replies" data-reply-count="${id}">0</span></div>`
      row.addEventListener('click', () => openThread(els, state, id), {
        signal
      })
      els.queueGlider.after(row)

      closeNewThread(els)
      state.listFilter = 'all'
      state.searchTerm = ''

      if (els.filterInput) {
        els.filterInput.value = ''
      }

      applyListFilters(els, state)
      openThread(els, state, id)
      toast(`Published ${num}`)
    },
    { signal }
  )

  els.palette?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.palette) {
        closePalette(els)
      }
    },
    { signal }
  )

  els.palInput?.addEventListener(
    'input',
    () => {
      state.palIdx = 0
      renderPalette(els, state)
    },
    { signal }
  )

  els.palInput?.addEventListener(
    'keydown',
    (event) => {
      const items = [
        ...(els.palList?.querySelectorAll<HTMLElement>('.pal-item') ??
          [])
      ]

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        state.palIdx = (state.palIdx + 1) % Math.max(1, items.length)
        renderPalette(els, state)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        state.palIdx =
          (state.palIdx - 1 + items.length) %
          Math.max(1, items.length)
        renderPalette(els, state)
      } else if (event.key === 'Enter' && items[state.palIdx]) {
        event.preventDefault()
        items[state.palIdx].click()
      }
    },
    { signal }
  )

  document.addEventListener(
    'rail:search',
    () => {
      if (!root.isConnected) {
        cleanupIfDetached(
          root,
          controller,
          resizeObserver,
          intersectionObserver
        )

        return
      }

      if (els.palette?.hidden) {
        openPalette(els, state)
      } else {
        closePalette(els)
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      if (!root.isConnected) {
        cleanupIfDetached(
          root,
          controller,
          resizeObserver,
          intersectionObserver
        )

        return
      }

      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()

        if (els.palette?.hidden) {
          openPalette(els, state)
        } else {
          closePalette(els)
        }

        return
      }

      if (event.key === 'Escape') {
        if (els.palette && !els.palette.hidden) {
          closePalette(els)

          return
        }

        if (els.ntModal && !els.ntModal.hidden) {
          closeNewThread(els)

          return
        }

        if (state.activeInlineComposer) {
          closeInlineComposer(state)

          return
        }

        if (els.listPane?.dataset.open === 'true') {
          closeListDrawer(els)

          return
        }

        if (root.dataset.zen === 'true') {
          toggleZen(els, false)
        }

        return
      }

      if (
        isTypingTarget(event.target) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (els.palette && !els.palette.hidden) ||
        (els.ntModal && !els.ntModal.hidden)
      ) {
        return
      }

      const key = event.key.toLowerCase()

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        stepThread(els, state, 1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        stepThread(els, state, -1)
      } else if (key === 'f') {
        event.preventDefault()
        toggleZen(els)
      } else if (key === 'n') {
        event.preventDefault()
        openNewThread(els)
      } else if (key === 'c') {
        event.preventDefault()
        closeInlineComposer(state)
        els.replyInput?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
        els.replyInput?.focus()
      } else if (key === 'h') {
        jumpToSolution(els)
      }
    },
    { signal }
  )

  syncBookmarkUI(els, state)
  refreshReplyCounts(els, state)
  refreshGeometry(els, state)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => refreshGeometry(els, state))
  )
}

let navBound = false

function bootForum(): void {
  if (!navBound) {
    navBound = true
    window.navigation?.addEventListener('navigatesuccess', initForum)
    window.addEventListener('popstate', initForum)
  }

  initForum()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootForum)
} else {
  bootForum()
}
