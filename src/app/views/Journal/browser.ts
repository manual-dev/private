import { countWords, estimateReadMin, filterEssays, getTagCounts } from './data.ts'

import type {
  EssayBlock,
  EssayCategory,
  IndexFilter,
  IndexLayout,
  JournalAuthor,
  JournalEssay,
  JournalInitialPayload,
  ReaderFont,
  ReaderSize,
  ReaderWidth,
  SavedHighlight
} from './data.ts'

interface PersistedJournalState {
  essays: JournalEssay[]
  highlights: SavedHighlight[]
  followedAuthors: string[]
  clappedEssays: string[]
  readerFont: ReaderFont
  readerSize: ReaderSize
  readerWidth: ReaderWidth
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
  query: string
  activeTag: string | null
  shelfTab: 'queue' | 'notes' | 'topics'
  artTab: 'outline' | 'notes' | 'responses'
  zen: boolean
  pendingHighlight: { essayId: string; blockId: string; excerpt: string } | null
  audioOpen: boolean
  audioPlaying: boolean
  audioElapsed: number
  audioDuration: number
  audioTimer: number | null
  toastTimer: number | null
  pendingJumpBlock: string | null
  scrollRaf: number | null
  signal: AbortSignal
}

const STORAGE_KEY = 'journal_state_v2'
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
    case 'trash':
      return `<svg ${attrs}><path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"/></svg>`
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
    highlights: payload.initialHighlights,
    followedAuthors: [],
    clappedEssays: [],
    readerFont: 'serif',
    readerSize: 'md',
    readerWidth: 'normal',
    layout: 'list'
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedJournalState>
    if (!Array.isArray(parsed.essays) || parsed.essays.length === 0) return fallback
    return {
      essays: parsed.essays,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : fallback.highlights,
      followedAuthors: Array.isArray(parsed.followedAuthors) ? parsed.followedAuthors : [],
      clappedEssays: Array.isArray(parsed.clappedEssays) ? parsed.clappedEssays : [],
      readerFont: parsed.readerFont === 'sans' ? 'sans' : 'serif',
      readerSize:
        parsed.readerSize === 'sm' || parsed.readerSize === 'lg' ? parsed.readerSize : 'md',
      readerWidth:
        parsed.readerWidth === 'narrow' || parsed.readerWidth === 'wide'
          ? parsed.readerWidth
          : 'normal',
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
  rt.root.dataset.layout = rt.state.layout
  rt.root.dataset.zen = rt.zen ? 'true' : 'false'

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-font]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setFont === rt.state.readerFont ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-size]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setSize === rt.state.readerSize ? 'true' : 'false')
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-width]')) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.setWidth === rt.state.readerWidth ? 'true' : 'false'
    )
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-set-layout]')) {
    btn.setAttribute('aria-pressed', btn.dataset.setLayout === rt.state.layout ? 'true' : 'false')
  }
  const zenBtn = document.getElementById('jn-zen-btn')
  if (zenBtn) zenBtn.setAttribute('aria-pressed', rt.zen ? 'true' : 'false')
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
  const essay = getActiveEssay(rt)

  if (bar) bar.hidden = !rt.audioOpen || !essay
  if (listenBtn) listenBtn.setAttribute('aria-pressed', rt.audioOpen ? 'true' : 'false')
  if (toggleBtn) toggleBtn.innerHTML = jnIconSvg(rt.audioPlaying ? 'pause' : 'play', 13)
  if (titleEl && essay) titleEl.textContent = essay.title
  if (timeEl) timeEl.textContent = `${formatClock(rt.audioElapsed)} / ${formatClock(rt.audioDuration)}`
  if (fillEl) {
    const ratio = rt.audioDuration > 0 ? Math.min(1, rt.audioElapsed / rt.audioDuration) : 0
    fillEl.style.transform = `scaleX(${ratio.toFixed(4)})`
  }
}

function startAudioTick(rt: JournalRuntime): void {
  if (rt.audioTimer !== null) window.clearInterval(rt.audioTimer)
  rt.audioPlaying = true
  rt.audioTimer = window.setInterval(() => {
    if (!rt.audioPlaying) return
    rt.audioElapsed += 1
    if (rt.audioElapsed >= rt.audioDuration) {
      rt.audioElapsed = rt.audioDuration
      stopAudio(rt, false)
      return
    }
    renderAudioBar(rt)
  }, 1000)
  renderAudioBar(rt)
}

function toggleAudio(rt: JournalRuntime): void {
  const essay = getActiveEssay(rt)
  if (!essay) return
  if (!rt.audioOpen) {
    rt.audioOpen = true
    rt.audioElapsed = 0
    rt.audioDuration = Math.max(60, essay.readMin * 60)
    startAudioTick(rt)
    return
  }
  stopAudio(rt, true)
}

function renderEssayRowHtml(rt: JournalRuntime, essay: JournalEssay): string {
  const author = getAuthor(rt, essay.authorId)
  const avatarCls = author.illustrated ? 'jn-avatar xs is-illus' : 'jn-avatar xs'
  const statusCls = essay.progress >= 100 ? 'jn-read-stat is-done' : 'jn-read-stat'
  const saveIcon = essay.saved ? jnIconSvg('bookmark-fill', 15) : jnIconSvg('bookmark', 15)
  const saveLabel = essay.saved ? 'Remove from queue' : 'Save to queue'
  return `<article class="jn-row" data-essay-card="${esc(essay.id)}">
    <button type="button" class="jn-row-thumb" data-open-essay="${esc(essay.id)}" aria-label="Read ${esc(essay.title)}">
      <img src="${esc(essay.image)}" alt="${esc(essay.alt)}" referrerpolicy="no-referrer" />
    </button>
    <div class="jn-row-body">
      <div class="jn-meta-line">
        <span class="jn-meta-cat">${esc(essay.category)}</span>
        <span aria-hidden="true">·</span>
        <span>${esc(essay.issue)}</span>
        <span aria-hidden="true">·</span>
        <time>${esc(essay.date)}</time>
      </div>
      <h3 class="jn-row-title">
        <button type="button" data-open-essay="${esc(essay.id)}">${esc(essay.title)}</button>
      </h3>
      <p class="jn-row-deck">${esc(essay.subtitle)}</p>
      <div class="jn-row-foot">
        <div class="jn-byline">
          <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avatarCls}" />
          <span>${esc(author.name)}</span>
        </div>
        <span class="jn-foot-spacer"></span>
        <span class="${statusCls}">${esc(statusLabel(essay))}</span>
        <button type="button" class="jn-icon-btn sm" data-toggle-save="${esc(essay.id)}" aria-pressed="${essay.saved ? 'true' : 'false'}" aria-label="${esc(saveLabel)}" title="${esc(saveLabel)}">${saveIcon}</button>
      </div>
    </div>
  </article>`
}

function renderLeadHtml(rt: JournalRuntime, essay: JournalEssay): string {
  const author = getAuthor(rt, essay.authorId)
  const avatarCls = author.illustrated ? 'jn-avatar sm is-illus' : 'jn-avatar sm'
  const saveIcon = essay.saved ? jnIconSvg('bookmark-fill', 15) : jnIconSvg('bookmark', 15)
  const ratio = Math.max(0, Math.min(1, essay.progress / 100))
  const statusCls = essay.progress >= 100 ? 'jn-read-stat is-done' : 'jn-read-stat'
  return `<button type="button" class="jn-lead-media" data-open-essay="${esc(essay.id)}" aria-label="Read ${esc(essay.title)}">
    <img src="${esc(essay.image)}" alt="${esc(essay.alt)}" referrerpolicy="no-referrer" />
  </button>
  <div class="jn-lead-copy">
    <div class="jn-meta-line">
      <span class="jn-meta-cat">${esc(essay.category)}</span>
      <span aria-hidden="true">·</span>
      <span>${esc(essay.issue)}</span>
      <span aria-hidden="true">·</span>
      <time>${esc(essay.date)}</time>
    </div>
    <h2 class="jn-lead-title">
      <button type="button" data-open-essay="${esc(essay.id)}">${esc(essay.title)}</button>
    </h2>
    <p class="jn-lead-deck">${esc(essay.subtitle)}</p>
    <div class="jn-lead-foot">
      <div class="jn-byline">
        <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avatarCls}" />
        <div class="jn-byline-copy">
          <strong>${esc(author.name)}</strong>
          <span>${esc(author.role)}</span>
        </div>
      </div>
      <div class="jn-lead-actions">
        <span class="${statusCls}">${esc(statusLabel(essay))}</span>
        <button type="button" class="jn-icon-btn sm" data-toggle-save="${esc(essay.id)}" aria-pressed="${essay.saved ? 'true' : 'false'}" aria-label="Save to queue">${saveIcon}</button>
      </div>
    </div>
    <div class="jn-progress-track" aria-hidden="true">
      <span class="jn-progress-fill" style="transform: scaleX(${ratio.toFixed(3)})"></span>
    </div>
  </div>`
}

function renderIndex(rt: JournalRuntime): void {
  const leadEl = document.getElementById('jn-lead-card')
  const listEl = document.getElementById('jn-essay-list')
  const emptyEl = document.getElementById('jn-index-empty')
  const metaEl = document.getElementById('jn-issue-meta')
  const clearTagBtn = document.getElementById('jn-clear-tag-btn')

  for (const tab of rt.root.querySelectorAll<HTMLButtonElement>('[data-index-filter]')) {
    const active = tab.dataset.indexFilter === rt.filter
    tab.dataset.active = active ? 'true' : 'false'
    tab.setAttribute('aria-selected', active ? 'true' : 'false')
  }

  const matched = filterEssays(rt.state.essays, rt.filter, rt.query, rt.activeTag)
  const latestIssue = rt.state.essays[0]?.issue ?? 'Issue 14'
  if (metaEl) {
    const unit = matched.length === 1 ? 'essay' : 'essays'
    metaEl.textContent = `${latestIssue} · ${matched.length} ${unit}`
  }
  if (clearTagBtn) {
    if (rt.activeTag) {
      clearTagBtn.hidden = false
      clearTagBtn.textContent = `Clear #${rt.activeTag}`
    } else {
      clearTagBtn.hidden = true
      clearTagBtn.textContent = ''
    }
  }

  if (matched.length === 0) {
    if (leadEl) leadEl.hidden = true
    if (listEl) listEl.innerHTML = ''
    if (emptyEl) emptyEl.hidden = false
    return
  }

  if (emptyEl) emptyEl.hidden = true
  const [lead, ...rest] = matched
  if (leadEl) {
    leadEl.hidden = false
    leadEl.dataset.essayCard = lead.id
    leadEl.innerHTML = renderLeadHtml(rt, lead)
  }
  if (listEl) {
    listEl.innerHTML = rest.map((e) => renderEssayRowHtml(rt, e)).join('')
  }
}

function renderHighlightsHtml(
  rt: JournalRuntime,
  items: SavedHighlight[],
  showEssayTitle: boolean
): string {
  if (items.length === 0) {
    return `<p class="jn-ctx-empty">Click any paragraph while reading to save a highlight or margin note.</p>`
  }
  return items
    .map((h) => {
      const essay = rt.state.essays.find((e) => e.id === h.essayId)
      const label = showEssayTitle && essay ? `${essay.issue} · ${h.createdAt}` : h.createdAt
      const noteHtml = h.note ? `<p>${esc(h.note)}</p>` : ''
      return `<div class="jn-note-item">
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
                return `<button type="button" class="jn-q-item" data-open-essay="${esc(e.id)}">
                  <strong>${esc(e.title)}</strong>
                  <span>${esc(sub)}</span>
                </button>`
              })
              .join('')
    }

    const q = rt.query.trim().toLowerCase()
    const filteredNotes = q
      ? rt.state.highlights.filter(
          (h) => h.excerpt.toLowerCase().includes(q) || h.note.toLowerCase().includes(q)
        )
      : rt.state.highlights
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

  const outList = document.getElementById('jn-outline-list')
  if (outList) {
    const headings = essay.blocks.filter((b) => b.type === 'h2')
    outList.innerHTML =
      headings.length === 0
        ? `<p class="jn-ctx-empty">Short essay — no section headings.</p>`
        : headings
            .map(
              (h, i) =>
                `<button type="button" class="jn-outline-link" data-jump-block="${esc(h.id)}" data-active="${i === 0 ? 'true' : 'false'}">${esc(h.text)}</button>`
            )
            .join('')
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
              return `<div class="jn-resp-item">
                <div class="jn-resp-head">
                  <img src="${esc(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${avCls}" />
                  <strong>${esc(author.name)}</strong>
                  <time>${esc(r.time)}</time>
                </div>
                <p>${esc(r.text)}</p>
              </div>`
            })
            .join('')
  }
}

function renderBlockHtml(b: EssayBlock, highlightedIds: Set<string>): string {
  const hlCls = highlightedIds.has(b.id) ? ' is-highlighted' : ''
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
  return `<p class="jn-block-p${hlCls}" id="blk-${esc(b.id)}" data-block-id="${esc(b.id)}" data-highlightable="true" title="Click to highlight & add a note">${esc(b.text)}</p>`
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
  const hlIds = new Set(
    rt.state.highlights.filter((h) => h.essayId === essay.id).map((h) => h.blockId)
  )

  if (crumbEl) crumbEl.textContent = `${essay.issue} · ${essay.category}`
  if (saveBtn) {
    saveBtn.setAttribute('aria-pressed', essay.saved ? 'true' : 'false')
    saveBtn.innerHTML = jnIconSvg(essay.saved ? 'bookmark-fill' : 'bookmark', 15)
  }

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

  const blocksHtml = essay.blocks.map((b) => renderBlockHtml(b, hlIds)).join('')
  const figureHtml = essay.image
    ? `<figure class="jn-figure">
        <img src="${esc(essay.image)}" alt="${esc(essay.alt)}" referrerpolicy="no-referrer" />
        <figcaption>${esc(essay.imageCaption)}</figcaption>
      </figure>`
    : ''

  bodyEl.innerHTML = `<header class="jn-art-head">
      <div class="jn-meta-line">
        <span class="jn-meta-cat">${esc(essay.category)}</span>
        <span aria-hidden="true">·</span>
        <span>${esc(essay.issue)}</span>
        <span aria-hidden="true">·</span>
        <time>${esc(essay.date)}</time>
        <span aria-hidden="true">·</span>
        <span>${essay.readMin} min read</span>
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
    ${figureHtml}
    ${blocksHtml}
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
  if (barFill) {
    barFill.style.transform = `scaleX(${(essay.progress / 100).toFixed(3)})`
  }

  if (rt.pendingJumpBlock) {
    const targetId = rt.pendingJumpBlock
    rt.pendingJumpBlock = null
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`blk-${targetId}`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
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
    closeTypePopover(rt)
    stopAudio(rt, true)
    renderIndex(rt)
  }
  renderShelf(rt)
}

function setShelfOpen(rt: JournalRuntime, open: boolean): void {
  const shelf = document.getElementById('jn-shelf')
  const scrim = document.getElementById('jn-drawer-scrim')
  if (shelf) shelf.dataset.drawer = open ? 'true' : 'false'
  if (scrim) scrim.hidden = !open
}

function closeTypePopover(rt: JournalRuntime): void {
  const pop = document.getElementById('jn-type-pop')
  const btn = document.getElementById('jn-type-btn')
  if (pop) pop.hidden = true
  if (btn) btn.setAttribute('aria-expanded', 'false')
  void rt
}

function openEssay(rt: JournalRuntime, essayId: string, jumpBlockId?: string): void {
  const essay = rt.state.essays.find((e) => e.id === essayId)
  if (!essay) return
  if (rt.activeEssayId !== essayId && rt.audioOpen) {
    stopAudio(rt, true)
  }
  rt.activeEssayId = essayId
  rt.view = 'article'
  rt.artTab = jumpBlockId ? 'notes' : 'outline'
  rt.pendingJumpBlock = jumpBlockId ?? null
  setShelfOpen(rt, false)
  syncView(rt)
}

function updateStudioStats(): void {
  const title = (document.getElementById('jn-st-title') as HTMLInputElement | null)?.value ?? ''
  const body = (document.getElementById('jn-st-content') as HTMLTextAreaElement | null)?.value ?? ''
  const stats = document.getElementById('jn-studio-stats')
  if (!stats) return
  const combined = `${title} ${body}`
  const words = countWords(body)
  const mins = estimateReadMin(combined)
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
    const emptySet = new Set<string>()
    const headTitle = title ? esc(title) : 'Untitled essay'
    const subHtml = sub ? `<p class="jn-art-sub">${esc(sub)}</p>` : ''
    const bodyHtml = blocks.length > 0
      ? blocks.map((b) => renderBlockHtml(b, emptySet)).join('')
      : `<p class="jn-ctx-empty">Write a paragraph in Edit mode to preview typography here.</p>`
    prevEl.innerHTML = `<div class="jn-art-head"><h1>${headTitle}</h1>${subHtml}</div>${bodyHtml}`
  }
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
  window.requestAnimationFrame(() => {
    document.getElementById('jn-st-title')?.focus()
  })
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

      if (!target.closest('#jn-type-pop')) {
        closeTypePopover(rt)
      }

      const openBtn = target.closest<HTMLElement>('[data-open-essay]')
      if (openBtn?.dataset.openEssay) {
        openEssay(rt, openBtn.dataset.openEssay)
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

      const tagBtn = target.closest<HTMLElement>('[data-pick-tag]')
      if (tagBtn?.dataset.pickTag) {
        const picked = tagBtn.dataset.pickTag
        rt.activeTag = rt.activeTag === picked ? null : picked
        rt.view = 'index'
        setShelfOpen(rt, false)
        syncView(rt)
        return
      }

      if (target.closest('#jn-clear-tag-btn')) {
        rt.activeTag = null
        renderIndex(rt)
        renderShelf(rt)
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
        setShelfOpen(rt, true)
        return
      }

      if (target.closest('[data-action="close-shelf"]') || target.closest('#jn-drawer-scrim')) {
        setShelfOpen(rt, false)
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
        toggleAudio(rt)
        return
      }

      if (target.closest('#jn-audio-toggle')) {
        if (rt.audioPlaying) {
          stopAudio(rt, false)
        } else {
          startAudioTick(rt)
        }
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
        rt.state.readerSize = s === 'sm' || s === 'lg' ? s : 'md'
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

      const followBtn = target.closest<HTMLElement>('[data-follow-author]')
      if (followBtn?.dataset.followAuthor) {
        const aid = followBtn.dataset.followAuthor
        const exists = rt.state.followedAuthors.includes(aid)
        rt.state.followedAuthors = exists
          ? rt.state.followedAuthors.filter((id) => id !== aid)
          : [...rt.state.followedAuthors, aid]
        saveState(rt.state)
        renderArticle(rt)
        showToast(rt, exists ? 'Unfollowed author' : 'Following author')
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
        const url = window.location.href
        navigator.clipboard?.writeText(url).catch(() => {})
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
        const el = document.getElementById(`blk-${jumpBlk.dataset.jumpBlock}`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setShelfOpen(rt, false)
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
        if (essay && block) {
          openNoteModal(rt, essay.id, block.id, block.text)
        }
      }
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
      const titleInput = document.getElementById('jn-st-title') as HTMLInputElement | null
      const subInput = document.getElementById('jn-st-sub') as HTMLInputElement | null
      const catSelect = document.getElementById('jn-st-cat') as HTMLSelectElement | null
      const tagsInput = document.getElementById('jn-st-tags') as HTMLInputElement | null
      const contentInput = document.getElementById('jn-st-content') as HTMLTextAreaElement | null
      const title = titleInput?.value.trim() ?? ''
      const content = contentInput?.value.trim() ?? ''
      if (!title || !content) return

      const rawTags = tagsInput?.value ?? ''
      const tags = rawTags
        .split(TAG_SPLIT_RE)
        .map((t) => t.replace(HASH_STRIP_RE, '').toLowerCase())
        .filter(Boolean)
      const blocks = parseDraftBlocks(content)
      const nextNum = 10 + rt.state.essays.length
      const newEssay: JournalEssay = {
        id: `e-${Date.now()}`,
        issue: `Issue ${nextNum}`,
        title,
        subtitle: subInput?.value.trim() || 'Fresh notes from the studio desk.',
        category: (catSelect?.value as EssayCategory) || 'Design',
        authorId: rt.currentUserId,
        date: 'Just now',
        readMin: estimateReadMin(content),
        image: NEW_ESSAY_IMAGES[rt.state.essays.length % NEW_ESSAY_IMAGES.length],
        imageCaption: 'Studio draft photograph.',
        alt: title,
        tags: tags.length > 0 ? tags : ['essay'],
        progress: 0,
        saved: true,
        claps: 1,
        blocks,
        responses: []
      }
      rt.state.essays = [newEssay, ...rt.state.essays]
      saveState(rt.state)
      studioForm.reset()
      closeStudio()
      openEssay(rt, newEssay.id)
      showToast(rt, 'Essay published to Journal')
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
      const noteText = input?.value.trim() ?? ''
      const hl: SavedHighlight = {
        id: `hl-${Date.now()}`,
        essayId: rt.pendingHighlight.essayId,
        blockId: rt.pendingHighlight.blockId,
        excerpt: rt.pendingHighlight.excerpt,
        note: noteText,
        createdAt: 'Just now'
      }
      rt.state.highlights = [hl, ...rt.state.highlights]
      saveState(rt.state)
      closeNoteModal(rt)
      if (rt.view === 'article') renderArticle(rt)
      renderShelf(rt)
      showToast(rt, 'Highlight saved to Notes')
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
        {
          id: `er-${Date.now()}`,
          authorId: rt.currentUserId,
          time: 'Just now',
          text,
          likes: 0
        }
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
        closeTypePopover(rt)
        setShelfOpen(rt, false)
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
    query: '',
    activeTag: null,
    shelfTab: 'queue',
    artTab: 'outline',
    zen: false,
    pendingHighlight: null,
    audioOpen: false,
    audioPlaying: false,
    audioElapsed: 0,
    audioDuration: 420,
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

  applyReaderPrefs(rt)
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
