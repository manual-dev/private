import {
  countWords,
  estimateReadMin,
  filterEssays,
  formatHighlightsMarkdown,
  getSeriesStats,
  getTagCounts
} from './data.ts'

import type {
  EssayBlock,
  EssayCategory,
  HighlightColor,
  IndexFilter,
  IndexLayout,
  JournalAuthor,
  JournalEssay,
  JournalInitialPayload,
  JournalSeries,
  LengthFilter,
  ReaderFont,
  ReaderSize,
  ReaderTone,
  ReaderWidth,
  SavedHighlight
} from './data.ts'

interface PersistedJournalState {
  essays: JournalEssay[]
  series: JournalSeries[]
  highlights: SavedHighlight[]
  followedAuthors: string[]
  clappedEssays: string[]
  likedResponses: string[]
  subscribed: boolean
  readerFont: ReaderFont
  readerSize: ReaderSize
  readerWidth: ReaderWidth
  readerTone: ReaderTone
  layout: IndexLayout
}

interface JournalRuntime {
  root: HTMLElement
  authors: Record<string, JournalAuthor>
  currentUserId: string
  state: PersistedJournalState
  view: 'index' | 'article'
  activeEssayId: string | null
  filter: IndexFilter
  lengthFilter: LengthFilter
  query: string
  activeTag: string | null
  activeSeriesId: string | null
  hlFilter: 'all' | HighlightColor
  draftColor: HighlightColor
  shelfTab: 'queue' | 'notes' | 'topics'
  artTab: 'outline' | 'notes' | 'responses'
  zen: boolean
  pendingHighlight: { essayId: string; blockId: string; excerpt: string } | null
  audioOpen: boolean
  audioPlaying: boolean
  audioElapsed: number
  audioDuration: number
  audioSpeed: number
  audioTimer: number | null
  toastTimer: number | null
  pendingJumpBlock: string | null
  scrollRaf: number | null
  signal: AbortSignal
}

const STORAGE_KEY = 'journal_state_v3'
const SPEED_STEPS = [1, 1.25, 1.5, 2]
const PARA_SPLIT_RE = /\n{2,}/
const QUOTE_PREFIX_RE = /^>\s*/
const HEADING_PREFIX_RE = /^##\s+/
const TAG_SPLIT_RE = /[,\s]+/
const HASH_STRIP_RE = /^#+/
const NEW_ESSAY_IMAGES = [
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1400&q=82',
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=82',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=82'
]

let journalActiveController: AbortController | null = null
let journalNavBound = false

function esc(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function jnIconSvg(name: string, size = 14): string {
  const attrs = `width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"`
  switch (name) {
    case 'bookmark':
      return `<svg ${attrs}><path d="M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z"/></svg>`
    case 'bookmark-fill':
      return `<svg ${attrs}><path d="M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z"/></svg>`
    case 'play':
      return `<svg ${attrs}><path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>`
    case 'pause':
      return `<svg ${attrs}><path d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/></svg>`
    case 'heart':
      return `<svg ${attrs}><path d="M178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40ZM128,214.8C109.74,204.16,32,155.69,32,102A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46C224,155.61,146.24,204.15,128,214.8Z"/></svg>`
    case 'heart-fill':
      return `<svg ${attrs}><path d="M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0C119.79,228.66,16,172,16,102A62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z"/></svg>`
    case 'share':
      return `<svg ${attrs}><path d="M176,160a39.89,39.89,0,0,0-28.62,12.09l-46.1-29.63a39.8,39.8,0,0,0,0-28.92l46.1-29.63a40,40,0,1,0-8.66-13.45l-46.1,29.63a40,40,0,1,0,0,55.82l46.1,29.63A40,40,0,1,0,176,160Zm0-128a24,24,0,1,1-24,24A24,24,0,0,1,176,32ZM64,152a24,24,0,1,1,24-24A24,24,0,0,1,64,152Zm112,72a24,24,0,1,1,24-24A24,24,0,0,1,176,224Z"/></svg>`
    case 'x':
      return `<svg ${attrs}><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>`
    case 'arrow-right':
      return `<svg ${attrs}><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg>`
    case 'audio':
      return `<svg ${attrs}><path d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM144,207.64,84.91,161.69A7.94,7.94,0,0,0,80,160H32V96H80a7.94,7.94,0,0,0,4.91-1.69L144,48.36ZM200,128a39.88,39.88,0,0,1-12.56,29.11,8,8,0,0,1-10.88-11.72,24,24,0,0,0,0-34.78,8,8,0,1,1,10.88-11.72A39.88,39.88,0,0,1,200,128Z"/></svg>`
    default:
      return `<svg ${attrs}><circle cx="128" cy="128" r="72"/></svg>`
  }
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function statusLabel(essay: JournalEssay): string {
  if (essay.progress >= 100) return 'Finished'
  if (essay.progress > 0) return `${essay.progress}% read`
  return `${essay.readMin} min`
}

function remainingMin(essay: JournalEssay): number {
  if (essay.progress >= 100) return 0
  return Math.max(1, Math.round((essay.readMin * (100 - essay.progress)) / 100))
}

function getAuthor(rt: JournalRuntime, authorId: string): JournalAuthor {
  return rt.authors[authorId] ?? Object.values(rt.authors)[0]
}

function getActiveEssay(rt: JournalRuntime): JournalEssay | null {
  if (!rt.activeEssayId) return null
  return rt.state.essays.find((e) => e.id === rt.activeEssayId) ?? null
}

function saveState(state: PersistedJournalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // WHY: Storage may be unavailable or full in restricted browsing modes.
  }
}

function loadState(payload: JournalInitialPayload): PersistedJournalState {
  const fallback: PersistedJournalState = {
    essays: payload.essays,
    series: payload.series,
    highlights: payload.initialHighlights,
    followedAuthors: [],
    clappedEssays: [],
    likedResponses: [],
    subscribed: false,
    readerFont: 'serif',
    readerSize: 'md',
    readerWidth: 'normal',
    readerTone: 'default',
    layout: 'list'
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedJournalState>
    if (!Array.isArray(parsed.essays) || parsed.essays.length === 0) return fallback
    return {
      essays: parsed.essays,
      series: Array.isArray(parsed.series) && parsed.series.length > 0 ? parsed.series : payload.series,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : fallback.highlights,
      followedAuthors: Array.isArray(parsed.followedAuthors) ? parsed.followedAuthors : [],
      clappedEssays: Array.isArray(parsed.clappedEssays) ? parsed.clappedEssays : [],
      likedResponses: Array.isArray(parsed.likedResponses) ? parsed.likedResponses : [],
      subscribed: Boolean(parsed.subscribed),
      readerFont: parsed.readerFont === 'sans' ? 'sans' : 'serif',
      readerSize:
        parsed.readerSize === 'sm' || parsed.readerSize === 'lg' || parsed.readerSize === 'xl'
          ? parsed.readerSize
          : 'md',
      readerWidth:
        parsed.readerWidth === 'narrow' || parsed.readerWidth === 'wide'
          ? parsed.readerWidth
          : 'normal',
      readerTone:
        parsed.readerTone === 'sepia' || parsed.readerTone === 'contrast'
          ? parsed.readerTone
          : 'default',
      layout: parsed.layout === 'grid' ? 'grid' : 'list'
    }
  } catch {
    return fallback
  }
}

function showToast(rt: JournalRuntime, msg: string): void {
  const el = document.getElementById('jn-toast')
  if (!el) return
  el.textContent = msg
  el.hidden = false
  if (rt.toastTimer !== null) window.clearTimeout(rt.toastTimer)
  rt.toastTimer = window.setTimeout(() => {
    el.hidden = true
    rt.toastTimer = null
  }, 2200)
}

function applyReaderPrefs(rt: JournalRuntime): void {
  rt.root.dataset.readerFont = rt.state.readerFont
  rt.root.dataset.readerSize = rt.state.readerSize
  rt.root.dataset.readerWidth = rt.state.readerWidth
  rt.root.dataset.readerTone = rt.state.readerTone
  rt.root.dataset.layout = rt.state.layout
  rt.root.dataset.zen = rt.zen ? 'true' : 'false'

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-font]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setFont === rt.state.readerFont ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-size]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setSize === rt.state.readerSize ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-width]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setWidth === rt.state.readerWidth ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-tone]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setTone === rt.state.readerTone ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-layout]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setLayout === rt.state.layout ? 'true' : 'false')
  }
  const zenBtn = document.getElementById('jn-zen-btn')
  if (zenBtn) zenBtn.setAttribute('aria-pressed', rt.zen ? 'true' : 'false')

  const subBtn = document.getElementById('jn-subscribe-btn')
  if (subBtn) {
    subBtn.setAttribute('aria-pressed', rt.state.subscribed ? 'true' : 'false')
    subBtn.textContent = rt.state.subscribed ? 'Subscribed' : 'Subscribe to issue'
  }

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-follow-author]')) {
    const aid = btn.dataset.followAuthor ?? ''
    const followed = rt.state.followedAuthors.includes(aid)
    btn.setAttribute('aria-pressed', followed ? 'true' : 'false')
    btn.textContent = followed ? 'Following' : 'Follow'
  }
}

function stopAudio(rt: JournalRuntime, hideBar: boolean): void {
  if (rt.audioTimer !== null) {
    window.clearInterval(rt.audioTimer)
    rt.audioTimer = null
  }
  rt.audioPlaying = false
  if (hideBar) {
    rt.audioOpen = false
    rt.audioElapsed = 0
  }
  renderAudioBar(rt)
}

function renderAudioBar(rt: JournalRuntime): void {
  const bar = document.getElementById('jn-audio-bar')
  const listenBtn = document.getElementById('jn-listen-btn')
  const toggleBtn = document.getElementById('jn-audio-toggle')
  const titleEl = document.getElementById('jn-audio-title')
  const timeEl = document.getElementById('jn-audio-time')
  const fillEl = document.getElementById('jn-audio-fill')
  const speedEl = document.getElementById('jn-audio-speed')
  const trackEl = document.getElementById('jn-audio-track')
  const essay = getActiveEssay(rt)

  if (bar) bar.hidden = !rt.audioOpen || !essay
  if (listenBtn) listenBtn.setAttribute('aria-pressed', rt.audioOpen ? 'true' : 'false')
  if (toggleBtn) toggleBtn.innerHTML = jnIconSvg(rt.audioPlaying ? 'pause' : 'play', 13)
  if (titleEl && essay) titleEl.textContent = essay.title
  if (timeEl) timeEl.textContent = `${formatClock(rt.audioElapsed)} / ${formatClock(rt.audioDuration)}`
  if (speedEl) speedEl.textContent = `${rt.audioSpeed}×`
  const ratio = rt.audioDuration > 0 ? Math.min(1, rt.audioElapsed / rt.audioDuration) : 0
  if (fillEl) fillEl.style.transform = `scaleX(${ratio.toFixed(4)})`
  if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(ratio * 100)))
}

function startAudioTick(rt: JournalRuntime): void {
  if (rt.audioTimer !== null) window.clearInterval(rt.audioTimer)
  rt.audioPlaying = true
  rt.audioTimer = window.setInterval(() => {
    if (!rt.audioPlaying) return
    rt.audioElapsed += rt.audioSpeed
    if (rt.audioElapsed >= rt.audioDuration) {
      rt.audioElapsed = rt.audioDuration
      stopAudio(rt, false)
      return
    }
    renderAudioBar(rt)
  }, 1000)
  renderAudioBar(rt)
}

function launchAudioForEssay(rt: JournalRuntime, essay: JournalEssay): void {
  rt.audioOpen = true
  rt.audioElapsed = 0
  rt.audioDuration = Math.max(60, (essay.audioMin ?? essay.readMin) * 60)
  startAudioTick(rt)
}

function renderArchiveRowHtml(rt: JournalRuntime, essay: JournalEssay, idx: number): string {
  const author = getAuthor(rt, essay.authorId)
  const series = essay.seriesId
    ? rt.state.series.find((s) => s.id === essay.seriesId)
    : undefined
  const avCls = author.illustrated ? 'jn-avatar xs is-illus' : 'jn-avatar xs'
  const statusCls = essay.progress >= 100 ? 'jn-read-stat is-done' : 'jn-read-stat'
  const saveIcon = essay.saved ? jnIconSvg('bookmark-fill', 15) : jnIconSvg('bookmark', 15)
  const saveLabel = essay.saved ? 'Remove from queue' : 'Save to queue'
  const hlCount = rt.state.highlights.filter((h) => h.essayId === essay.id).length
  const num = String(idx + 1).padStart(2, '0')
  const serHtml = series
    ? `<span aria-hidden="true">·</span><span class="jn-meta-series">${esc(series.title)} · Pt ${essay.seriesPart ?? 1}</span>`
    : ''
  const audioHtml = essay.audioMin ? `<span class="jn-meta-quiet">· ${essay.audioMin}m audio</span>` : ''
  const noteHtml =
    hlCount > 0 ? `<span class="jn-meta-quiet">· ${hlCount} ${hlCount === 1 ? 'note' : 'notes'}</span>` : ''

  return `<article class="jn-row" data-essay-card="${esc(essay.id)}">
    <span class="jn-row-num" aria-hidden="true">${num}</span>
    <button type="button" class="jn-row-thumb" data-open-essay="${esc(essay.id)}" aria-label="Read ${esc(essay.title)}">
      <img src="${esc(essay.image)}" alt="${esc(essay.alt)}" referrerpolicy="no-referrer" />
    </button>
    <div class="jn-row-body">
      <div class="jn-meta-line">
        <span class="jn-meta-cat">${esc(essay.category)}</span>
        ${serHtml}
        <span aria-hidden="true">·</span>
        <time>${esc(essay.date)}</time>
      </div>
      <h3 class="jn-row-title">
        <button type="button" data-open-essay="${esc(essay.id)}">${esc(essay.title)}</button>
      </h3>
      <p class="jn-row-deck">${esc(essay.subtitle)}</p>
      <div class="jn-row-foot">
        <div class="jn-byline">
          <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avCls}" />
          <span>${esc(author.name)}</span>
        </div>
        ${audioHtml}
        ${noteHtml}
        <span class="jn-foot-spacer"></span>
        <span class="${statusCls}">${esc(statusLabel(essay))}</span>
        <button type="button" class="jn-icon-btn sm" data-toggle-save="${esc(essay.id)}" aria-pressed="${essay.saved ? 'true' : 'false'}" aria-label="${esc(saveLabel)}">${saveIcon}</button>
      </div>
    </div>
  </article>`
}

function renderCoverHtml(rt: JournalRuntime, cover: JournalEssay): string {
  const author = getAuthor(rt, cover.authorId)
  const avCls = author.illustrated ? 'jn-avatar sm is-illus' : 'jn-avatar sm'
  const ratio = Math.max(0, Math.min(1, cover.progress / 100))
  const ctaLabel =
    cover.progress >= 100
      ? 'Read again'
      : cover.progress > 0
        ? `Continue · ${cover.progress}%`
        : 'Read essay'
  const saveIcon = cover.saved ? jnIconSvg('bookmark-fill', 15) : jnIconSvg('bookmark', 15)
  const listenBtn = cover.audioMin
    ? `<button type="button" class="jn-ghost-btn" data-listen-essay="${esc(cover.id)}">${jnIconSvg('audio', 13)}<span>Listen · ${cover.audioMin}m</span></button>`
    : ''

  return `<button type="button" class="jn-cover-media" data-open-essay="${esc(cover.id)}" aria-label="Read cover essay: ${esc(cover.title)}">
    <img src="${esc(cover.image)}" alt="${esc(cover.alt)}" referrerpolicy="no-referrer" />
  </button>
  <div class="jn-cover-placard">
    <div class="jn-meta-line">
      <span class="jn-meta-cat">Cover Story</span>
      <span aria-hidden="true">·</span>
      <span>${esc(cover.category)}</span>
      <span aria-hidden="true">·</span>
      <span>${cover.readMin} min</span>
    </div>
    <h2 class="jn-cover-title">
      <button type="button" data-open-essay="${esc(cover.id)}">${esc(cover.title)}</button>
    </h2>
    <p class="jn-cover-deck">${esc(cover.subtitle)}</p>
    <div class="jn-cover-byline">
      <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avCls}" />
      <div class="jn-byline-copy">
        <strong>${esc(author.name)}</strong>
        <span>${esc(author.role)} · ${esc(cover.date)}</span>
      </div>
    </div>
    <div class="jn-progress-track" aria-hidden="true">
      <span class="jn-progress-fill" style="transform: scaleX(${ratio.toFixed(3)})"></span>
    </div>
    <div class="jn-cover-actions">
      <button type="button" class="jn-primary-btn" data-open-essay="${esc(cover.id)}">
        <span>${esc(ctaLabel)}</span>
        ${jnIconSvg('arrow-right', 13)}
      </button>
      ${listenBtn}
      <span class="jn-foot-spacer"></span>
      <button type="button" class="jn-icon-btn sm" data-toggle-save="${esc(cover.id)}" aria-pressed="${cover.saved ? 'true' : 'false'}" aria-label="Save cover story to queue">${saveIcon}</button>
    </div>
  </div>`
}

function renderIndex(rt: JournalRuntime): void {
  const showcaseEl = document.getElementById('jn-editorial-showcase')
  const coverEl = document.getElementById('jn-cover-spread')
  const seriesBand = document.getElementById('jn-series-band')
  const listEl = document.getElementById('jn-essay-list')
  const emptyEl = document.getElementById('jn-index-empty')
  const metaEl = document.getElementById('jn-issue-meta')
  const headingEl = document.getElementById('jn-archive-heading')
  const activeFilterBar = document.getElementById('jn-active-filter-bar')
  const activeFilterLabel = document.getElementById('jn-active-filter-label')
  const edMetaEl = document.getElementById('jn-edition-meta')
  const lenSelect = document.getElementById('jn-length-select') as HTMLSelectElement | null

  if (lenSelect) lenSelect.value = rt.lengthFilter

  for (const tab of rt.root.querySelectorAll<HTMLButtonElement>('[data-index-filter]')) {
    const active = tab.dataset.indexFilter === rt.filter
    tab.dataset.active = active ? 'true' : 'false'
    tab.setAttribute('aria-selected', active ? 'true' : 'false')
  }

  const isFiltered =
    rt.filter !== 'all' ||
    rt.lengthFilter !== 'any' ||
    Boolean(rt.query.trim()) ||
    Boolean(rt.activeTag) ||
    Boolean(rt.activeSeriesId)

  if (showcaseEl) showcaseEl.hidden = isFiltered
  if (edMetaEl) edMetaEl.textContent = `Audio + Print · ${rt.state.essays.length} essays`

  if (activeFilterBar && activeFilterLabel) {
    const parts: string[] = []
    if (rt.filter !== 'all') parts.push(rt.filter)
    if (rt.activeSeriesId) {
      const ser = rt.state.series.find((s) => s.id === rt.activeSeriesId)
      if (ser) parts.push(`Series: ${ser.title}`)
    }
    if (rt.activeTag) parts.push(`#${rt.activeTag}`)
    if (rt.lengthFilter === 'short') parts.push('Quick ≤ 5 min')
    if (rt.lengthFilter === 'long') parts.push('Long read 7+ min')
    if (rt.lengthFilter === 'audio') parts.push('Audio edition')
    if (rt.query.trim()) parts.push(`"${rt.query.trim()}"`)
    activeFilterBar.hidden = parts.length === 0
    activeFilterLabel.textContent = `Filtering by ${parts.join(' · ')}`
  }

  if (coverEl && rt.state.essays[0]) {
    coverEl.dataset.essayCard = rt.state.essays[0].id
    coverEl.innerHTML = renderCoverHtml(rt, rt.state.essays[0])
  }

  if (seriesBand) {
    seriesBand.innerHTML = rt.state.series
      .map((ser) => {
        const st = getSeriesStats(ser, rt.state.essays)
        const ratio = Math.max(0, Math.min(1, st.avgProgress / 100))
        return `<button type="button" class="jn-series-card" data-pick-series="${esc(ser.id)}">
          <div class="jn-ser-top">
            <span class="jn-ser-roman">${esc(ser.roman)}</span>
            <span class="jn-ser-meta">${st.count} essays · ${st.totalMin}m</span>
          </div>
          <h3>${esc(ser.title)}</h3>
          <p>${esc(ser.subtitle)}</p>
          <div class="jn-ser-foot">
            <div class="jn-progress-track" aria-hidden="true">
              <span class="jn-progress-fill" style="transform: scaleX(${ratio.toFixed(3)})"></span>
            </div>
            <span>${st.avgProgress}% complete</span>
          </div>
        </button>`
      })
      .join('')
  }

  const matched = filterEssays(
    rt.state.essays,
    rt.filter,
    rt.query,
    rt.activeTag,
    rt.lengthFilter,
    rt.activeSeriesId
  )
  if (headingEl) {
    headingEl.textContent = isFiltered ? 'Matching essays' : 'Archive & dispatches'
  }
  if (metaEl) {
    metaEl.textContent = `${matched.length} ${matched.length === 1 ? 'essay' : 'essays'}`
  }

  if (matched.length === 0) {
    if (listEl) listEl.innerHTML = ''
    if (emptyEl) emptyEl.hidden = false
  } else {
    if (emptyEl) emptyEl.hidden = true
    if (listEl) {
      listEl.innerHTML = matched.map((e, i) => renderArchiveRowHtml(rt, e, i)).join('')
    }
  }
}

function renderHighlightsHtml(
  rt: JournalRuntime,
  items: SavedHighlight[],
  showEssayTitle: boolean
): string {
  if (items.length === 0) {
    return `<p class="jn-ctx-empty">Click any paragraph while reading to save a color-coded highlight or margin note.</p>`
  }
  return items
    .map((h) => {
      const essay = rt.state.essays.find((e) => e.id === h.essayId)
      const label = showEssayTitle && essay ? `${essay.issue} · ${h.createdAt}` : h.createdAt
      const noteHtml = h.note ? `<p>${esc(h.note)}</p>` : ''
      return `<div class="jn-note-item is-${esc(h.color)}">
        <blockquote>${esc(h.excerpt)}</blockquote>
        ${noteHtml}
        <div class="jn-note-foot">
          <span>${esc(label)}</span>
          <span>
            <button type="button" data-jump-note="${esc(h.id)}">Jump</button>
            <span aria-hidden="true"> · </span>
            <button type="button" data-delete-note="${esc(h.id)}">Delete</button>
          </span>
        </div>
      </div>`
    })
    .join('')
}

function renderShelf(rt: JournalRuntime): void {
  const indexTabs = document.getElementById('jn-index-ctx-tabs')
  const artTabs = document.getElementById('jn-art-ctx-tabs')
  const indexBody = document.getElementById('jn-shelf-index-body')
  const artBody = document.getElementById('jn-shelf-art-body')
  const notesCountEl = document.getElementById('jn-notes-count')

  const isArt = rt.view === 'article' && getActiveEssay(rt) !== null
  if (indexTabs) indexTabs.hidden = isArt
  if (artTabs) artTabs.hidden = !isArt
  if (indexBody) indexBody.hidden = isArt
  if (artBody) artBody.hidden = !isArt
  if (notesCountEl) notesCountEl.textContent = String(rt.state.highlights.length)

  if (!isArt) {
    for (const tab of rt.root.querySelectorAll<HTMLButtonElement>('[data-shelf-tab]')) {
      const active = tab.dataset.shelfTab === rt.shelfTab
      tab.dataset.active = active ? 'true' : 'false'
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
    }
    const qPanel = document.getElementById('jn-sp-queue')
    const nPanel = document.getElementById('jn-sp-notes')
    const tPanel = document.getElementById('jn-sp-topics')
    if (qPanel) qPanel.hidden = rt.shelfTab !== 'queue'
    if (nPanel) nPanel.hidden = rt.shelfTab !== 'notes'
    if (tPanel) tPanel.hidden = rt.shelfTab !== 'topics'

    const saved = rt.state.essays.filter((e) => e.saved)
    const minsLeft = saved.reduce((sum, e) => sum + remainingMin(e), 0)
    const minsEl = document.getElementById('jn-queue-mins')
    if (minsEl) minsEl.textContent = `${minsLeft} min left`
    const qList = document.getElementById('jn-queue-list')
    if (qList) {
      qList.innerHTML =
        saved.length === 0
          ? `<p class="jn-ctx-empty">Bookmark essays to build a quiet reading queue.</p>`
          : saved
              .map((e) => {
                const sub =
                  e.progress >= 100
                    ? `${e.issue} · Finished`
                    : `${e.issue} · ${remainingMin(e)} min left`
                return `<div class="jn-q-row">
                  <button type="button" class="jn-q-item" data-open-essay="${esc(e.id)}">
                    <strong>${esc(e.title)}</strong>
                    <span>${esc(sub)}</span>
                  </button>
                  <button type="button" class="jn-icon-btn sm" data-toggle-save="${esc(e.id)}" aria-label="Remove from queue">${jnIconSvg('x', 12)}</button>
                </div>`
              })
              .join('')
    }

    for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-hl-filter]')) {
      btn.setAttribute('aria-pressed', btn.dataset.hlFilter === rt.hlFilter ? 'true' : 'false')
    }
    const q = rt.query.trim().toLowerCase()
    const filteredNotes = rt.state.highlights.filter((h) => {
      if (rt.hlFilter !== 'all' && h.color !== rt.hlFilter) return false
      if (!q) return true
      return h.excerpt.toLowerCase().includes(q) || h.note.toLowerCase().includes(q)
    })
    const gNotes = document.getElementById('jn-global-notes-list')
    if (gNotes) gNotes.innerHTML = renderHighlightsHtml(rt, filteredNotes, true)

    const topicsEl = document.getElementById('jn-topics-list')
    if (topicsEl) {
      topicsEl.innerHTML = getTagCounts(rt.state.essays)
        .map((t) => {
          const active = rt.activeTag === t.tag ? 'true' : 'false'
          return `<button type="button" class="jn-topic-row" data-pick-tag="${esc(t.tag)}" data-active="${active}">
            <span>#${esc(t.tag)}</span>
            <span class="jn-topic-n">${t.count}</span>
          </button>`
        })
        .join('')
    }
    return
  }

  const essay = getActiveEssay(rt)
  if (!essay) return

  for (const tab of rt.root.querySelectorAll<HTMLButtonElement>('[data-art-tab]')) {
    const active = tab.dataset.artTab === rt.artTab
    tab.dataset.active = active ? 'true' : 'false'
    tab.setAttribute('aria-selected', active ? 'true' : 'false')
  }
  const outPanel = document.getElementById('jn-ap-outline')
  const nPanel = document.getElementById('jn-ap-notes')
  const rPanel = document.getElementById('jn-ap-responses')
  if (outPanel) outPanel.hidden = rt.artTab !== 'outline'
  if (nPanel) nPanel.hidden = rt.artTab !== 'notes'
  if (rPanel) rPanel.hidden = rt.artTab !== 'responses'

  const pctMeta = document.getElementById('jn-art-pct-meta')
  if (pctMeta) pctMeta.textContent = `${essay.progress}% read`

  const outList = document.getElementById('jn-outline-list')
  if (outList) {
    const headings = essay.blocks.filter((b) => b.type === 'h2')
    const fnLink =
      essay.footnotes.length > 0
        ? `<button type="button" class="jn-outline-link" data-jump-block="footnotes">Footnotes (${essay.footnotes.length})</button>`
        : ''
    outList.innerHTML =
      headings.length === 0 && !fnLink
        ? `<p class="jn-ctx-empty">Short dispatch — no section headings.</p>`
        : headings
            .map(
              (h, i) =>
                `<button type="button" class="jn-outline-link" data-jump-block="${esc(h.id)}" data-active="${i === 0 ? 'true' : 'false'}">${esc(h.text)}</button>`
            )
            .join('') + fnLink
  }

  const aNotes = document.getElementById('jn-art-notes-list')
  if (aNotes) {
    const mine = rt.state.highlights.filter((h) => h.essayId === essay.id)
    aNotes.innerHTML = renderHighlightsHtml(rt, mine, false)
  }

  const rList = document.getElementById('jn-responses-list')
  if (rList) {
    rList.innerHTML =
      essay.responses.length === 0
        ? `<p class="jn-ctx-empty">No responses yet. Start the margin conversation below.</p>`
        : essay.responses
            .map((r) => {
              const author = getAuthor(rt, r.authorId)
              const avCls = author.illustrated ? 'jn-avatar xs is-illus' : 'jn-avatar xs'
              const liked = rt.state.likedResponses.includes(r.id)
              return `<div class="jn-resp-item">
                <div class="jn-resp-head">
                  <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avCls}" />
                  <strong>${esc(author.name)}</strong>
                  <time>${esc(r.time)}</time>
                </div>
                <p>${esc(r.text)}</p>
                <button type="button" class="jn-resp-like" data-like-resp="${esc(r.id)}" aria-pressed="${liked ? 'true' : 'false'}">
                  ${jnIconSvg(liked ? 'heart-fill' : 'heart', 12)}
                  <span>${r.likes}</span>
                </button>
              </div>`
            })
            .join('')
  }
}

function renderBlockHtml(
  b: EssayBlock,
  hlColorMap: Map<string, HighlightColor>,
  isFirstPara: boolean
): string {
  const color = hlColorMap.get(b.id)
  const hlCls = color ? ` hl-${color}` : ''
  const fnRefs =
    b.footnoteNums && b.footnoteNums.length > 0
      ? b.footnoteNums
          .map(
            (n) =>
              `<button type="button" class="jn-fn-ref" data-jump-fn="${n}" aria-label="Footnote ${n}">${n}</button>`
          )
          .join('')
      : ''

  if (b.type === 'h2') {
    return `<h2 class="jn-block-h2" id="blk-${esc(b.id)}" data-block-id="${esc(b.id)}">${esc(b.text)}</h2>`
  }
  if (b.type === 'quote') {
    const citeHtml = b.cite ? `<cite>— ${esc(b.cite)}</cite>` : ''
    return `<blockquote class="jn-block-quote${hlCls}" id="blk-${esc(b.id)}" data-block-id="${esc(b.id)}" data-highlightable="true" title="Click to highlight & add a note">
      <p>${esc(b.text)}</p>
      ${citeHtml}
    </blockquote>`
  }
  if (b.type === 'code') {
    const fname = b.filename ?? b.lang ?? 'snippet'
    return `<div class="jn-block-code" id="blk-${esc(b.id)}">
      <div class="jn-code-head">
        <span>${esc(fname)}</span>
        <button type="button" data-copy-code="${esc(b.id)}">Copy</button>
      </div>
      <pre><code>${esc(b.text)}</code></pre>
    </div>`
  }
  if (b.type === 'note') {
    return `<aside class="jn-block-note" id="blk-${esc(b.id)}">${esc(b.text)}</aside>`
  }
  const leadCls = isFirstPara ? ' is-lead-para' : ''
  return `<p class="jn-block-p${leadCls}${hlCls}" id="blk-${esc(b.id)}" data-block-id="${esc(b.id)}" data-highlightable="true" title="Click to highlight & add a note">${esc(b.text)}${fnRefs}</p>`
}

function renderArticle(rt: JournalRuntime): void {
  const essay = getActiveEssay(rt)
  const bodyEl = document.getElementById('jn-article-body')
  const crumbEl = document.getElementById('jn-art-crumb')
  const saveBtn = document.getElementById('jn-art-save-btn')
  const scrollEl = document.getElementById('jn-article-scroll')
  if (!essay || !bodyEl) return

  const author = getAuthor(rt, essay.authorId)
  const isFollowed = rt.state.followedAuthors.includes(author.id)
  const isClapped = rt.state.clappedEssays.includes(essay.id)
  const avCls = author.illustrated ? 'jn-avatar sm is-illus' : 'jn-avatar sm'
  const bioAvCls = author.illustrated ? 'jn-avatar lg is-illus' : 'jn-avatar lg'
  const hlMap = new Map<string, HighlightColor>()
  for (const h of rt.state.highlights) {
    if (h.essayId === essay.id) hlMap.set(h.blockId, h.color)
  }

  const leftMin = remainingMin(essay)
  if (crumbEl) crumbEl.textContent = `${essay.issue} · ${leftMin}m left · ${essay.progress}%`
  if (saveBtn) {
    saveBtn.setAttribute('aria-pressed', essay.saved ? 'true' : 'false')
    saveBtn.innerHTML = jnIconSvg(essay.saved ? 'bookmark-fill' : 'bookmark', 15)
  }

  const series = essay.seriesId ? rt.state.series.find((s) => s.id === essay.seriesId) : null
  let seriesBannerHtml = ''
  if (series) {
    const pos = Math.max(0, series.essayIds.indexOf(essay.id))
    const nextPartId = series.essayIds[pos + 1]
    const nextBtn = nextPartId
      ? `<button type="button" data-open-essay="${esc(nextPartId)}">Next part →</button>`
      : `<button type="button" data-pick-series="${esc(series.id)}">View full series</button>`
    seriesBannerHtml = `<div class="jn-series-banner">
      <span><strong>Series · ${esc(series.title)}</strong> — Part ${pos + 1} of ${series.essayIds.length}</span>
      ${nextBtn}
    </div>`
  }

  const takeawaysHtml =
    essay.keyPoints.length > 0
      ? `<details class="jn-takeaways">
          <summary>In brief · ${essay.keyPoints.length} takeaways</summary>
          <ul>${essay.keyPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
        </details>`
      : ''

  let seenFirstPara = false
  const blocksHtml = essay.blocks
    .map((b) => {
      const isFirst = b.type === 'p' && !seenFirstPara
      if (isFirst) seenFirstPara = true
      return renderBlockHtml(b, hlMap, isFirst)
    })
    .join('')

  const footnotesHtml =
    essay.footnotes.length > 0
      ? `<section class="jn-footnotes" id="blk-footnotes" aria-label="Footnotes">
          <span class="jn-kicker">Footnotes</span>
          <ol>${essay.footnotes
            .map((f) => {
              const ref = f.refLabel ? ` <em>(${esc(f.refLabel)})</em>` : ''
              return `<li id="fn-${f.num}">${esc(f.text)}${ref}</li>`
            })
            .join('')}</ol>
        </section>`
      : ''

  const idx = rt.state.essays.findIndex((e) => e.id === essay.id)
  const prevEssay = idx > 0 ? rt.state.essays[idx - 1] : null
  const nextEssay = idx >= 0 && idx < rt.state.essays.length - 1 ? rt.state.essays[idx + 1] : null
  const prevHtml = prevEssay
    ? `<button type="button" class="jn-pn-btn" data-open-essay="${esc(prevEssay.id)}">
        <span>Previous</span>
        <strong>${esc(prevEssay.title)}</strong>
      </button>`
    : '<div></div>'
  const nextHtml = nextEssay
    ? `<button type="button" class="jn-pn-btn is-next" data-open-essay="${esc(nextEssay.id)}">
        <span>Next essay</span>
        <strong>${esc(nextEssay.title)}</strong>
      </button>`
    : '<div></div>'

  const wordCount = countWords(essay.blocks.map((b) => b.text).join(' '))
  const audioMeta = essay.audioMin ? ` · ${essay.audioMin}m audio` : ''
  const figureHtml = essay.image
    ? `<figure class="jn-figure">
        <img src="${esc(essay.image)}" alt="${esc(essay.alt)}" referrerpolicy="no-referrer" />
        <figcaption>${esc(essay.imageCaption)}</figcaption>
      </figure>`
    : ''

  bodyEl.innerHTML = `${seriesBannerHtml}
    <header class="jn-art-head">
      <div class="jn-meta-line">
        <span class="jn-meta-cat">${esc(essay.category)}</span>
        <span aria-hidden="true">·</span>
        <span>${esc(essay.issue)}</span>
        <span aria-hidden="true">·</span>
        <time>${esc(essay.date)}</time>
        <span aria-hidden="true">·</span>
        <span>${wordCount} words${audioMeta}</span>
      </div>
      <h1>${esc(essay.title)}</h1>
      <p class="jn-art-sub">${esc(essay.subtitle)}</p>
      <div class="jn-art-byline">
        <div class="jn-byline">
          <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avCls}" />
          <div class="jn-byline-copy">
            <strong>${esc(author.name)}</strong>
            <span>${esc(author.role)}</span>
          </div>
        </div>
        <button type="button" class="jn-follow-btn" data-follow-author="${esc(author.id)}" aria-pressed="${isFollowed ? 'true' : 'false'}">${isFollowed ? 'Following' : 'Follow'}</button>
      </div>
    </header>
    ${takeawaysHtml}
    ${figureHtml}
    ${blocksHtml}
    ${footnotesHtml}
    <section class="jn-author-card" aria-label="About the author">
      <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${bioAvCls}" />
      <div class="jn-ac-copy">
        <span>Written by ${esc(author.role)}</span>
        <strong>${esc(author.name)}</strong>
        <p>${esc(author.bio)}</p>
      </div>
      <button type="button" class="jn-follow-btn" data-follow-author="${esc(author.id)}" aria-pressed="${isFollowed ? 'true' : 'false'}">${isFollowed ? 'Following' : 'Follow'}</button>
    </section>
    <footer class="jn-art-footer">
      <div class="jn-art-actions">
        <button type="button" class="jn-clap-btn" id="jn-clap-btn" aria-pressed="${isClapped ? 'true' : 'false'}">
          ${jnIconSvg(isClapped ? 'heart-fill' : 'heart', 14)}
          <span>${essay.claps}</span>
        </button>
        <button type="button" class="jn-ghost-btn" id="jn-share-btn">
          ${jnIconSvg('share', 13)}
          <span>Copy link</span>
        </button>
      </div>
      <div class="jn-prev-next">
        ${prevHtml}
        ${nextHtml}
      </div>
    </footer>`

  const barFill = document.getElementById('jn-read-progress-fill')
  if (barFill) barFill.style.transform = `scaleX(${(essay.progress / 100).toFixed(3)})`

  if (rt.pendingJumpBlock) {
    const targetId = rt.pendingJumpBlock
    rt.pendingJumpBlock = null
    window.requestAnimationFrame(() => {
      document.getElementById(`blk-${targetId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  } else if (scrollEl) {
    scrollEl.scrollTop = 0
  }

  renderAudioBar(rt)
}

function syncView(rt: JournalRuntime): void {
  const indexEl = document.getElementById('jn-view-index')
  const artEl = document.getElementById('jn-view-article')
  const isArt = rt.view === 'article' && getActiveEssay(rt) !== null

  rt.root.dataset.view = isArt ? 'article' : 'index'
  if (indexEl) indexEl.hidden = isArt
  if (artEl) artEl.hidden = !isArt

  if (isArt) {
    renderArticle(rt)
  } else {
    closeTypePopover()
    stopAudio(rt, true)
    renderIndex(rt)
  }
  applyReaderPrefs(rt)
  renderShelf(rt)
}

function setShelfOpen(open: boolean): void {
  const shelf = document.getElementById('jn-shelf')
  const scrim = document.getElementById('jn-drawer-scrim')
  if (shelf) shelf.dataset.drawer = open ? 'true' : 'false'
  if (scrim) scrim.hidden = !open
}

function closeTypePopover(): void {
  const pop = document.getElementById('jn-type-pop')
  const btn = document.getElementById('jn-type-btn')
  if (pop) pop.hidden = true
  if (btn) btn.setAttribute('aria-expanded', 'false')
}

function openEssay(rt: JournalRuntime, essayId: string, jumpBlockId?: string, autoAudio = false): void {
  const essay = rt.state.essays.find((e) => e.id === essayId)
  if (!essay) return
  if (rt.activeEssayId !== essayId && rt.audioOpen) stopAudio(rt, true)
  rt.activeEssayId = essayId
  rt.view = 'article'
  rt.artTab = jumpBlockId ? 'notes' : 'outline'
  rt.pendingJumpBlock = jumpBlockId ?? null
  setShelfOpen(false)
  syncView(rt)
  if (autoAudio) launchAudioForEssay(rt, essay)
}

function parseDraftBlocks(raw: string): EssayBlock[] {
  const chunks = raw
    .trim()
    .split(PARA_SPLIT_RE)
    .map((c) => c.trim())
    .filter(Boolean)
  return chunks.map((chunk, i) => {
    const id = `draft-${i}`
    if (HEADING_PREFIX_RE.test(chunk)) {
      return { id, type: 'h2', text: chunk.replace(HEADING_PREFIX_RE, '').trim() }
    }
    if (QUOTE_PREFIX_RE.test(chunk)) {
      return { id, type: 'quote', text: chunk.replace(QUOTE_PREFIX_RE, '').trim() }
    }
    return { id, type: 'p', text: chunk }
  })
}

function updateStudioStats(): void {
  const title = (document.getElementById('jn-st-title') as HTMLInputElement | null)?.value ?? ''
  const body = (document.getElementById('jn-st-content') as HTMLTextAreaElement | null)?.value ?? ''
  const stats = document.getElementById('jn-studio-stats')
  if (!stats) return
  const words = countWords(body)
  const mins = estimateReadMin(`${title} ${body}`)
  stats.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${mins} min read`
}

function setStudioMode(mode: 'edit' | 'preview'): void {
  const editEl = document.getElementById('jn-st-edit')
  const prevEl = document.getElementById('jn-st-preview')
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-studio-mode]')) {
    btn.dataset.active = btn.dataset.studioMode === mode ? 'true' : 'false'
  }
  if (editEl) editEl.hidden = mode !== 'edit'
  if (prevEl) prevEl.hidden = mode !== 'preview'
  if (mode === 'preview' && prevEl) {
    const title = (document.getElementById('jn-st-title') as HTMLInputElement | null)?.value.trim() ?? ''
    const sub = (document.getElementById('jn-st-sub') as HTMLInputElement | null)?.value.trim() ?? ''
    const raw = (document.getElementById('jn-st-content') as HTMLTextAreaElement | null)?.value ?? ''
    const blocks = parseDraftBlocks(raw)
    const emptyMap = new Map<string, HighlightColor>()
    let seenFirst = false
    const bodyHtml =
      blocks.length > 0
        ? blocks
            .map((b) => {
              const first = b.type === 'p' && !seenFirst
              if (first) seenFirst = true
              return renderBlockHtml(b, emptyMap, first)
            })
            .join('')
        : `<p class="jn-ctx-empty">Write a paragraph in Edit mode to preview typography here.</p>`
    const subHtml = sub ? `<p class="jn-art-sub">${esc(sub)}</p>` : ''
    prevEl.innerHTML = `<div class="jn-art-head"><h1>${title ? esc(title) : 'Untitled essay'}</h1>${subHtml}</div>${bodyHtml}`
  }
}

function closeStudio(): void {
  const modal = document.getElementById('jn-studio-modal')
  if (modal) modal.hidden = true
}

function openStudio(): void {
  const modal = document.getElementById('jn-studio-modal')
  if (!modal) return
  modal.hidden = false
  setStudioMode('edit')
  updateStudioStats()
  window.requestAnimationFrame(() => document.getElementById('jn-st-title')?.focus())
}

function closeNoteModal(rt: JournalRuntime): void {
  const modal = document.getElementById('jn-note-modal')
  if (modal) modal.hidden = true
  rt.pendingHighlight = null
}

function openNoteModal(rt: JournalRuntime, essayId: string, blockId: string, excerpt: string): void {
  const modal = document.getElementById('jn-note-modal')
  const exEl = document.getElementById('jn-nm-excerpt')
  const input = document.getElementById('jn-nm-input') as HTMLTextAreaElement | null
  if (!modal || !exEl || !input) return
  rt.pendingHighlight = { essayId, blockId, excerpt }
  rt.draftColor = 'amber'
  for (const btn of modal.querySelectorAll<HTMLButtonElement>('[data-hl-color]')) {
    btn.setAttribute('aria-pressed', btn.dataset.hlColor === rt.draftColor ? 'true' : 'false')
  }
  exEl.textContent = excerpt
  input.value = ''
  modal.hidden = false
  window.requestAnimationFrame(() => input.focus())
}

function updateScrollProgress(rt: JournalRuntime): void {
  if (rt.view !== 'article') return
  const scrollEl = document.getElementById('jn-article-scroll')
  const essay = getActiveEssay(rt)
  const fillEl = document.getElementById('jn-read-progress-fill')
  if (!scrollEl || !essay || !fillEl) return

  const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight)
  const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, scrollEl.scrollTop / maxScroll)) : 1
  fillEl.style.transform = `scaleX(${ratio.toFixed(4)})`

  const pct = Math.round(ratio * 100)
  if (pct > essay.progress) {
    essay.progress = pct
    saveState(rt.state)
  }
  const leftMin = remainingMin(essay)
  const crumbEl = document.getElementById('jn-art-crumb')
  if (crumbEl) crumbEl.textContent = `${essay.issue} · ${leftMin}m left · ${essay.progress}%`
  const pctMeta = document.getElementById('jn-art-pct-meta')
  if (pctMeta) pctMeta.textContent = `${essay.progress}% read`

  const headings = essay.blocks.filter((b) => b.type === 'h2')
  let activeId = headings[0]?.id ?? ''
  for (const h of headings) {
    const node = document.getElementById(`blk-${h.id}`)
    if (!node) continue
    const offset = node.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top
    if (offset <= 120) activeId = h.id
  }
  for (const link of rt.root.querySelectorAll<HTMLButtonElement>('[data-jump-block]')) {
    link.dataset.active = link.dataset.jumpBlock === activeId ? 'true' : 'false'
  }
}

function bindEvents(rt: JournalRuntime): void {
  const { signal } = rt

  rt.root.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as HTMLElement | null
      if (!target) return

      const typeBtn = target.closest('#jn-type-btn')
      if (typeBtn) {
        const pop = document.getElementById('jn-type-pop')
        if (pop) {
          const nextOpen = pop.hidden
          pop.hidden = !nextOpen
          typeBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false')
        }
        return
      }
      if (!target.closest('#jn-type-pop')) closeTypePopover()

      const fnBtn = target.closest<HTMLElement>('[data-jump-fn]')
      if (fnBtn?.dataset.jumpFn) {
        ev.stopPropagation()
        document.getElementById(`fn-${fnBtn.dataset.jumpFn}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }

      const listenEssayBtn = target.closest<HTMLElement>('[data-listen-essay]')
      if (listenEssayBtn?.dataset.listenEssay) {
        openEssay(rt, listenEssayBtn.dataset.listenEssay, undefined, true)
        return
      }

      const openBtn = target.closest<HTMLElement>('[data-open-essay]')
      if (openBtn?.dataset.openEssay) {
        openEssay(rt, openBtn.dataset.openEssay, openBtn.dataset.jumpToBlock)
        return
      }

      const saveBtn = target.closest<HTMLElement>('[data-toggle-save]')
      if (saveBtn?.dataset.toggleSave) {
        const essay = rt.state.essays.find((e) => e.id === saveBtn.dataset.toggleSave)
        if (essay) {
          essay.saved = !essay.saved
          saveState(rt.state)
          if (rt.view === 'index') renderIndex(rt)
          renderShelf(rt)
          showToast(rt, essay.saved ? 'Added to reading queue' : 'Removed from queue')
        }
        return
      }

      if (target.closest('#jn-art-save-btn')) {
        const essay = getActiveEssay(rt)
        if (essay) {
          essay.saved = !essay.saved
          saveState(rt.state)
          renderArticle(rt)
          renderShelf(rt)
          showToast(rt, essay.saved ? 'Added to reading queue' : 'Removed from queue')
        }
        return
      }

      const filterBtn = target.closest<HTMLElement>('[data-index-filter]')
      if (filterBtn?.dataset.indexFilter) {
        rt.filter = filterBtn.dataset.indexFilter as IndexFilter
        renderIndex(rt)
        return
      }

      const seriesBtn = target.closest<HTMLElement>('[data-pick-series]')
      if (seriesBtn?.dataset.pickSeries) {
        rt.activeSeriesId = seriesBtn.dataset.pickSeries
        rt.filter = 'all'
        rt.view = 'index'
        syncView(rt)
        document.getElementById('jn-archive-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }

      const tagBtn = target.closest<HTMLElement>('[data-pick-tag]')
      if (tagBtn?.dataset.pickTag) {
        rt.activeTag = rt.activeTag === tagBtn.dataset.pickTag ? null : tagBtn.dataset.pickTag
        rt.view = 'index'
        setShelfOpen(false)
        syncView(rt)
        return
      }

      if (target.closest('#jn-clear-filters-btn')) {
        rt.filter = 'all'
        rt.lengthFilter = 'any'
        rt.activeTag = null
        rt.activeSeriesId = null
        rt.query = ''
        const si = document.getElementById('jn-search-input') as HTMLInputElement | null
        if (si) si.value = ''
        renderIndex(rt)
        renderShelf(rt)
        return
      }

      const layoutBtn = target.closest<HTMLElement>('[data-set-layout]')
      if (layoutBtn?.dataset.setLayout) {
        rt.state.layout = layoutBtn.dataset.setLayout === 'grid' ? 'grid' : 'list'
        saveState(rt.state)
        applyReaderPrefs(rt)
        return
      }

      const shelfTabBtn = target.closest<HTMLElement>('[data-shelf-tab]')
      if (shelfTabBtn?.dataset.shelfTab) {
        rt.shelfTab = shelfTabBtn.dataset.shelfTab as 'queue' | 'notes' | 'topics'
        renderShelf(rt)
        return
      }

      const artTabBtn = target.closest<HTMLElement>('[data-art-tab]')
      if (artTabBtn?.dataset.artTab) {
        rt.artTab = artTabBtn.dataset.artTab as 'outline' | 'notes' | 'responses'
        renderShelf(rt)
        return
      }

      const hlFilterBtn = target.closest<HTMLElement>('[data-hl-filter]')
      if (hlFilterBtn?.dataset.hlFilter) {
        rt.hlFilter = hlFilterBtn.dataset.hlFilter as 'all' | HighlightColor
        renderShelf(rt)
        return
      }

      const hlColorBtn = target.closest<HTMLElement>('[data-hl-color]')
      if (hlColorBtn?.dataset.hlColor) {
        rt.draftColor = hlColorBtn.dataset.hlColor as HighlightColor
        for (const b of rt.root.querySelectorAll<HTMLButtonElement>('[data-hl-color]')) {
          b.setAttribute('aria-pressed', b.dataset.hlColor === rt.draftColor ? 'true' : 'false')
        }
        return
      }

      if (target.closest('#jn-export-md-btn')) {
        const md = formatHighlightsMarkdown(rt.state.highlights, rt.state.essays)
        navigator.clipboard?.writeText(md).catch(() => {})
        showToast(rt, 'Copied highlights as Markdown')
        return
      }

      if (target.closest('#jn-export-art-md-btn')) {
        const essay = getActiveEssay(rt)
        const items = essay ? rt.state.highlights.filter((h) => h.essayId === essay.id) : []
        const md = formatHighlightsMarkdown(items, rt.state.essays)
        navigator.clipboard?.writeText(md).catch(() => {})
        showToast(rt, 'Copied essay notes as Markdown')
        return
      }

      if (target.closest('#jn-subscribe-btn')) {
        rt.state.subscribed = !rt.state.subscribed
        saveState(rt.state)
        applyReaderPrefs(rt)
        showToast(rt, rt.state.subscribed ? 'Subscribed to weekly issue digest' : 'Unsubscribed')
        return
      }

      if (target.closest('#jn-back-index-btn')) {
        rt.view = 'index'
        syncView(rt)
        return
      }

      if (target.closest('#jn-zen-btn')) {
        rt.zen = !rt.zen
        applyReaderPrefs(rt)
        return
      }

      if (target.closest('[data-action="open-shelf"]')) {
        setShelfOpen(true)
        return
      }
      if (target.closest('[data-action="close-shelf"]') || target.closest('#jn-drawer-scrim')) {
        setShelfOpen(false)
        return
      }

      if (target.closest('[data-action="open-studio"]')) {
        openStudio()
        return
      }
      if (target.closest('[data-close-studio]')) {
        closeStudio()
        return
      }

      const studioModeBtn = target.closest<HTMLElement>('[data-studio-mode]')
      if (studioModeBtn?.dataset.studioMode) {
        setStudioMode(studioModeBtn.dataset.studioMode === 'preview' ? 'preview' : 'edit')
        return
      }

      if (target.closest('#jn-listen-btn')) {
        const essay = getActiveEssay(rt)
        if (!essay) return
        if (rt.audioOpen) stopAudio(rt, true)
        else launchAudioForEssay(rt, essay)
        return
      }

      if (target.closest('#jn-audio-toggle')) {
        if (rt.audioPlaying) stopAudio(rt, false)
        else startAudioTick(rt)
        return
      }

      if (target.closest('#jn-audio-back')) {
        rt.audioElapsed = Math.max(0, rt.audioElapsed - 15)
        renderAudioBar(rt)
        return
      }

      if (target.closest('#jn-audio-fwd')) {
        rt.audioElapsed = Math.min(rt.audioDuration, rt.audioElapsed + 15)
        renderAudioBar(rt)
        return
      }

      if (target.closest('#jn-audio-speed')) {
        const idx = SPEED_STEPS.indexOf(rt.audioSpeed)
        rt.audioSpeed = SPEED_STEPS[(idx + 1) % SPEED_STEPS.length]
        renderAudioBar(rt)
        return
      }

      const track = target.closest<HTMLElement>('#jn-audio-track')
      if (track) {
        const rect = track.getBoundingClientRect()
        const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)) : 0
        rt.audioElapsed = Math.round(rt.audioDuration * ratio)
        renderAudioBar(rt)
        return
      }

      if (target.closest('#jn-audio-close')) {
        stopAudio(rt, true)
        return
      }

      const fontBtn = target.closest<HTMLElement>('[data-set-font]')
      if (fontBtn?.dataset.setFont) {
        rt.state.readerFont = fontBtn.dataset.setFont === 'sans' ? 'sans' : 'serif'
        saveState(rt.state)
        applyReaderPrefs(rt)
        return
      }

      const sizeBtn = target.closest<HTMLElement>('[data-set-size]')
      if (sizeBtn?.dataset.setSize) {
        const s = sizeBtn.dataset.setSize
        rt.state.readerSize = s === 'sm' || s === 'lg' || s === 'xl' ? s : 'md'
        saveState(rt.state)
        applyReaderPrefs(rt)
        return
      }

      const widthBtn = target.closest<HTMLElement>('[data-set-width]')
      if (widthBtn?.dataset.setWidth) {
        const w = widthBtn.dataset.setWidth
        rt.state.readerWidth = w === 'narrow' || w === 'wide' ? w : 'normal'
        saveState(rt.state)
        applyReaderPrefs(rt)
        return
      }

      const toneBtn = target.closest<HTMLElement>('[data-set-tone]')
      if (toneBtn?.dataset.setTone) {
        const t = toneBtn.dataset.setTone
        rt.state.readerTone = t === 'sepia' || t === 'contrast' ? t : 'default'
        saveState(rt.state)
        applyReaderPrefs(rt)
        return
      }

      const followBtn = target.closest<HTMLElement>('[data-follow-author]')
      if (followBtn?.dataset.followAuthor) {
        const aid = followBtn.dataset.followAuthor
        const exists = rt.state.followedAuthors.includes(aid)
        rt.state.followedAuthors = exists
          ? rt.state.followedAuthors.filter((id) => id !== aid)
          : [...rt.state.followedAuthors, aid]
        saveState(rt.state)
        applyReaderPrefs(rt)
        showToast(rt, exists ? 'Unfollowed writer' : 'Following writer')
        return
      }

      const likeRespBtn = target.closest<HTMLElement>('[data-like-resp]')
      if (likeRespBtn?.dataset.likeResp) {
        const essay = getActiveEssay(rt)
        const rid = likeRespBtn.dataset.likeResp
        const resp = essay?.responses.find((r) => r.id === rid)
        if (resp) {
          const liked = rt.state.likedResponses.includes(rid)
          rt.state.likedResponses = liked
            ? rt.state.likedResponses.filter((id) => id !== rid)
            : [...rt.state.likedResponses, rid]
          resp.likes = Math.max(0, resp.likes + (liked ? -1 : 1))
          saveState(rt.state)
          renderShelf(rt)
        }
        return
      }

      if (target.closest('#jn-clap-btn')) {
        const essay = getActiveEssay(rt)
        if (essay) {
          const already = rt.state.clappedEssays.includes(essay.id)
          rt.state.clappedEssays = already
            ? rt.state.clappedEssays.filter((id) => id !== essay.id)
            : [...rt.state.clappedEssays, essay.id]
          essay.claps = Math.max(0, essay.claps + (already ? -1 : 1))
          saveState(rt.state)
          renderArticle(rt)
        }
        return
      }

      if (target.closest('#jn-share-btn')) {
        navigator.clipboard?.writeText(window.location.href).catch(() => {})
        showToast(rt, 'Essay link copied')
        return
      }

      const copyCodeBtn = target.closest<HTMLElement>('[data-copy-code]')
      if (copyCodeBtn?.dataset.copyCode) {
        const essay = getActiveEssay(rt)
        const block = essay?.blocks.find((b) => b.id === copyCodeBtn.dataset.copyCode)
        if (block) {
          navigator.clipboard?.writeText(block.text).catch(() => {})
          showToast(rt, 'Snippet copied')
        }
        return
      }

      const jumpBlk = target.closest<HTMLElement>('[data-jump-block]')
      if (jumpBlk?.dataset.jumpBlock) {
        document.getElementById(`blk-${jumpBlk.dataset.jumpBlock}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setShelfOpen(false)
        return
      }

      const jumpNote = target.closest<HTMLElement>('[data-jump-note]')
      if (jumpNote?.dataset.jumpNote) {
        const hl = rt.state.highlights.find((h) => h.id === jumpNote.dataset.jumpNote)
        if (hl) openEssay(rt, hl.essayId, hl.blockId)
        return
      }

      const delNote = target.closest<HTMLElement>('[data-delete-note]')
      if (delNote?.dataset.deleteNote) {
        const hid = delNote.dataset.deleteNote
        rt.state.highlights = rt.state.highlights.filter((h) => h.id !== hid)
        saveState(rt.state)
        if (rt.view === 'article') renderArticle(rt)
        renderShelf(rt)
        showToast(rt, 'Highlight removed')
        return
      }

      if (target.closest('#jn-nm-close') || target.closest('#jn-nm-cancel')) {
        closeNoteModal(rt)
        return
      }

      const hlTarget = target.closest<HTMLElement>('[data-highlightable="true"]')
      if (hlTarget?.dataset.blockId) {
        const essay = getActiveEssay(rt)
        const block = essay?.blocks.find((b) => b.id === hlTarget.dataset.blockId)
        if (essay && block) openNoteModal(rt, essay.id, block.id, block.text)
      }
    },
    { signal }
  )

  const lenSelect = document.getElementById('jn-length-select') as HTMLSelectElement | null
  lenSelect?.addEventListener(
    'change',
    () => {
      rt.lengthFilter = lenSelect.value as LengthFilter
      renderIndex(rt)
    },
    { signal }
  )

  const searchInput = document.getElementById('jn-search-input') as HTMLInputElement | null
  searchInput?.addEventListener(
    'input',
    () => {
      rt.query = searchInput.value
      if (rt.view === 'index') renderIndex(rt)
      renderShelf(rt)
    },
    { signal }
  )

  const scrollEl = document.getElementById('jn-article-scroll')
  scrollEl?.addEventListener(
    'scroll',
    () => {
      if (rt.scrollRaf !== null) return
      rt.scrollRaf = window.requestAnimationFrame(() => {
        rt.scrollRaf = null
        updateScrollProgress(rt)
      })
    },
    { signal, passive: true }
  )

  document.getElementById('jn-st-title')?.addEventListener('input', updateStudioStats, { signal })
  document.getElementById('jn-st-content')?.addEventListener('input', updateStudioStats, { signal })

  const studioForm = document.getElementById('jn-studio-form') as HTMLFormElement | null
  studioForm?.addEventListener(
    'submit',
    (ev) => {
      ev.preventDefault()
      const title = (document.getElementById('jn-st-title') as HTMLInputElement | null)?.value.trim() ?? ''
      const sub = (document.getElementById('jn-st-sub') as HTMLInputElement | null)?.value.trim() ?? ''
      const cat = (document.getElementById('jn-st-cat') as HTMLSelectElement | null)?.value as EssayCategory
      const seriesId = (document.getElementById('jn-st-series') as HTMLSelectElement | null)?.value || undefined
      const rawTags = (document.getElementById('jn-st-tags') as HTMLInputElement | null)?.value ?? ''
      const content = (document.getElementById('jn-st-content') as HTMLTextAreaElement | null)?.value.trim() ?? ''
      if (!title || !content) return

      const tags = rawTags
        .split(TAG_SPLIT_RE)
        .map((t) => t.replace(HASH_STRIP_RE, '').toLowerCase())
        .filter(Boolean)
      const blocks = parseDraftBlocks(content)
      const readMin = estimateReadMin(content)
      const newEssay: JournalEssay = {
        id: `e-${Date.now()}`,
        issue: 'Issue 14',
        title,
        subtitle: sub || 'Fresh essay published from the studio desk.',
        category: cat || 'Design',
        authorId: rt.currentUserId,
        date: 'Just now',
        readMin,
        audioMin: readMin,
        seriesId,
        image: NEW_ESSAY_IMAGES[rt.state.essays.length % NEW_ESSAY_IMAGES.length],
        imageCaption: 'Studio draft photograph.',
        alt: title,
        tags: tags.length > 0 ? tags : ['essay'],
        keyPoints: [],
        progress: 0,
        saved: true,
        claps: 1,
        blocks,
        footnotes: [],
        responses: []
      }
      if (seriesId) {
        const ser = rt.state.series.find((s) => s.id === seriesId)
        if (ser) {
          ser.essayIds = [...ser.essayIds, newEssay.id]
          newEssay.seriesPart = ser.essayIds.length
        }
      }
      rt.state.essays = [newEssay, ...rt.state.essays]
      saveState(rt.state)
      studioForm.reset()
      closeStudio()
      openEssay(rt, newEssay.id)
      showToast(rt, 'Essay published to Issue 14')
    },
    { signal }
  )

  const noteForm = document.getElementById('jn-nm-form') as HTMLFormElement | null
  noteForm?.addEventListener(
    'submit',
    (ev) => {
      ev.preventDefault()
      if (!rt.pendingHighlight) return
      const input = document.getElementById('jn-nm-input') as HTMLTextAreaElement | null
      const hl: SavedHighlight = {
        id: `hl-${Date.now()}`,
        essayId: rt.pendingHighlight.essayId,
        blockId: rt.pendingHighlight.blockId,
        excerpt: rt.pendingHighlight.excerpt,
        note: input?.value.trim() ?? '',
        color: rt.draftColor,
        createdAt: 'Just now'
      }
      rt.state.highlights = [hl, ...rt.state.highlights]
      saveState(rt.state)
      closeNoteModal(rt)
      if (rt.view === 'article') renderArticle(rt)
      renderShelf(rt)
      showToast(rt, 'Highlight saved to notebook')
    },
    { signal }
  )

  const respForm = document.getElementById('jn-resp-form') as HTMLFormElement | null
  respForm?.addEventListener(
    'submit',
    (ev) => {
      ev.preventDefault()
      const essay = getActiveEssay(rt)
      const input = document.getElementById('jn-resp-input') as HTMLTextAreaElement | null
      const text = input?.value.trim() ?? ''
      if (!essay || !text) return
      essay.responses = [
        ...essay.responses,
        { id: `er-${Date.now()}`, authorId: rt.currentUserId, time: 'Just now', text, likes: 0 }
      ]
      saveState(rt.state)
      if (input) input.value = ''
      renderShelf(rt)
      showToast(rt, 'Response posted')
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (ev) => {
      const tag = (ev.target as HTMLElement | null)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (ev.key === 'Escape') {
        closeStudio()
        closeNoteModal(rt)
        closeTypePopover()
        setShelfOpen(false)
        return
      }
      if (!typing && ev.key.toLowerCase() === 'f' && rt.view === 'article') {
        rt.zen = !rt.zen
        applyReaderPrefs(rt)
      }
    },
    { signal }
  )
}

function mountJournal(): void {
  if (journalActiveController) {
    journalActiveController.abort()
    journalActiveController = null
  }
  const root = document.getElementById('journal')
  const payloadEl = document.getElementById('journal-payload')
  const rawJson = payloadEl?.dataset.json
  if (!root || !rawJson) return

  let payload: JournalInitialPayload
  try {
    payload = JSON.parse(rawJson) as JournalInitialPayload
  } catch {
    return
  }

  const controller = new AbortController()
  journalActiveController = controller

  const rt: JournalRuntime = {
    root,
    authors: payload.authors,
    currentUserId: payload.currentUserId,
    state: loadState(payload),
    view: 'index',
    activeEssayId: null,
    filter: 'all',
    lengthFilter: 'any',
    query: '',
    activeTag: null,
    activeSeriesId: null,
    hlFilter: 'all',
    draftColor: 'amber',
    shelfTab: 'queue',
    artTab: 'outline',
    zen: false,
    pendingHighlight: null,
    audioOpen: false,
    audioPlaying: false,
    audioElapsed: 0,
    audioDuration: 420,
    audioSpeed: 1,
    audioTimer: null,
    toastTimer: null,
    pendingJumpBlock: null,
    scrollRaf: null,
    signal: controller.signal
  }

  controller.signal.addEventListener('abort', () => {
    if (rt.audioTimer !== null) window.clearInterval(rt.audioTimer)
    if (rt.toastTimer !== null) window.clearTimeout(rt.toastTimer)
    if (rt.scrollRaf !== null) window.cancelAnimationFrame(rt.scrollRaf)
  })

  syncView(rt)
  bindEvents(rt)
}

mountJournal()

if (!journalNavBound) {
  journalNavBound = true
  // WHY: Re-mount when navigating between SPA views inside the Bun framework shell.
  const nav = (window as unknown as { navigation?: EventTarget }).navigation
  nav?.addEventListener('navigatesuccess', () => {
    if (document.getElementById('journal')) mountJournal()
  })
}
