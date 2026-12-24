import {
  PAGE_TEMPLATES,
  computeGraphLayout,
  computeLineDiff,
  countWords,
  estimateReadMin,
  extractExcerpt,
  extractHeadings,
  extractWikiLinks,
  findBacklinks,
  findOrphanPages,
  findUnlinkedMentions,
  formatShortDate,
  getAdjacentPages,
  getHealthStats,
  getRevisionBody,
  renderMarkdownHtml,
  resolvePageByTitle,
  searchVault,
  slugify,
  toggleTaskInMarkdown
} from './data.ts'

import type {
  WikiInitialPayload,
  WikiMember,
  WikiPage,
  WikiStatus,
  WikiTemplateId,
  WikiViewMode
} from './data.ts'

const STORAGE_KEY = 'wiki_vault_v2'
const SVG_NS = 'http://www.w3.org/2000/svg'
const CODE_BLOCK_RE = /```[\s\S]*?```/g

const STATUS_LABELS: Record<WikiStatus, string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

interface WikiPersistedState {
  pages: WikiPage[]
  collapsedFolders: string[]
  readerFont: 'sans' | 'serif'
}

interface PaletteEntry {
  kind: 'page' | 'command'
  id: string
  title: string
  meta: string
  snippet: string
  pageId?: string
  action?: () => void
}

interface WikiRuntime {
  root: HTMLElement
  currentUserId: string
  folders: string[]
  members: Record<string, WikiMember>
  seedPages: WikiPage[]
  state: WikiPersistedState
  view: WikiViewMode
  activePageId: string | null
  asideTab: 'outline' | 'links'
  homeStatusFilter: WikiStatus | null
  treeQuery: string
  editorPane: 'source' | 'split' | 'preview'
  editorBaselineTitle: string
  editorBaselineBody: string
  editorDirty: boolean
  autosaveTimer: number | null
  diffFromId: string | null
  diffToId: string | null
  diffMode: 'unified' | 'side'
  graphScope: 'global' | 'local'
  suggestItems: WikiPage[]
  suggestIndex: number
  suggestStart: number
  paletteEntries: PaletteEntry[]
  paletteIndex: number
  confirmDeleteId: string | null
  confirmDeleteTimer: number | null
  confirmReset: boolean
  confirmResetTimer: number | null
  toastTimer: number | null
  scrollRaf: number | null
  signal: AbortSignal
}

let activeController: AbortController | null = null
let activeWiki: WikiRuntime | null = null
let navBound = false

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function todayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function clonePages(pages: WikiPage[]): WikiPage[] {
  return pages.map((p) => ({
    ...p,
    revisions: p.revisions.map((r) => ({ ...r }))
  }))
}

function loadPayload(root: HTMLElement): WikiInitialPayload | null {
  const raw = root.dataset.init
  if (!raw) return null
  try {
    return JSON.parse(raw) as WikiInitialPayload
  } catch {
    return null
  }
}

function loadState(seedPages: WikiPage[]): WikiPersistedState {
  const fallback: WikiPersistedState = {
    pages: clonePages(seedPages),
    collapsedFolders: [],
    readerFont: 'sans'
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<WikiPersistedState>
    if (!Array.isArray(parsed.pages) || parsed.pages.length === 0) {
      return fallback
    }
    return {
      pages: parsed.pages.map((p) => ({
        ...p,
        revisions: Array.isArray(p.revisions)
          ? p.revisions.map((r) => ({ ...r }))
          : []
      })),
      collapsedFolders: Array.isArray(parsed.collapsedFolders)
        ? parsed.collapsedFolders
        : [],
      readerFont: parsed.readerFont === 'serif' ? 'serif' : 'sans'
    }
  } catch {
    return fallback
  }
}

function saveState(rt: WikiRuntime): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rt.state))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function getActivePage(rt: WikiRuntime): WikiPage | null {
  if (!rt.activePageId) return null
  return rt.state.pages.find((p) => p.id === rt.activePageId) ?? null
}

function getMember(rt: WikiRuntime, id: string): WikiMember {
  return (
    rt.members[id] ??
    rt.members[rt.currentUserId] ??
    Object.values(rt.members)[0]
  )
}

function el<T extends HTMLElement = HTMLElement>(
  rt: WikiRuntime,
  id: string
): T | null {
  return rt.root.querySelector<T>(`#${id}`)
}

function showToast(rt: WikiRuntime, message: string): void {
  const toast = el(rt, 'wk-toast')
  if (!toast) return
  toast.textContent = message
  toast.hidden = false
  if (rt.toastTimer !== null) window.clearTimeout(rt.toastTimer)
  rt.toastTimer = window.setTimeout(() => {
    toast.hidden = true
    rt.toastTimer = null
  }, 2400)
}

function downloadFile(
  filename: string,
  content: string,
  mime: string
): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function closeMobileDrawers(rt: WikiRuntime): void {
  const win = rt.root.querySelector('.window')
  if (win) {
    win.removeAttribute('data-drawer')
  }
}

function syncUrl(rt: WikiRuntime, replace = false): void {
  try {
    const url = new URL(window.location.href)
    if (rt.view === 'home') {
      url.searchParams.delete('page')
      url.searchParams.delete('mode')
    } else if (rt.view === 'graph' && !rt.activePageId) {
      url.searchParams.delete('page')
      url.searchParams.set('mode', 'graph')
    } else {
      if (rt.activePageId) {
        url.searchParams.set('page', rt.activePageId)
      }
      if (rt.view !== 'read') {
        url.searchParams.set('mode', rt.view)
      } else {
        url.searchParams.delete('mode')
      }
    }
    if (replace) {
      window.history.replaceState(null, '', url.toString())
    } else if (url.toString() !== window.location.href) {
      window.history.pushState(null, '', url.toString())
    }
  } catch {
    // Ignore history API issues inside restricted iframes
  }
}

function linkFirstUnlinkedMention(
  sourceBody: string,
  targetTitle: string
): string | null {
  const lowerTarget = targetTitle.toLowerCase()
  const codeRanges: Array<[number, number]> = []
  CODE_BLOCK_RE.lastIndex = 0
  let cm = CODE_BLOCK_RE.exec(sourceBody)
  while (cm) {
    codeRanges.push([cm.index, cm.index + cm[0].length])
    cm = CODE_BLOCK_RE.exec(sourceBody)
  }

  const linkRanges: Array<[number, number]> = []
  const linkRe = /\[\[[^\]]+\]\]/g
  let lm = linkRe.exec(sourceBody)
  while (lm) {
    linkRanges.push([lm.index, lm.index + lm[0].length])
    lm = linkRe.exec(sourceBody)
  }

  const lowerBody = sourceBody.toLowerCase()
  let searchFrom = 0
  while (searchFrom < lowerBody.length) {
    const idx = lowerBody.indexOf(lowerTarget, searchFrom)
    if (idx === -1) return null
    const end = idx + lowerTarget.length
    const inCode = codeRanges.some(([s, e]) => idx >= s && idx < e)
    const inLink = linkRanges.some(([s, e]) => idx >= s && idx < e)
    if (!inCode && !inLink) {
      return `${sourceBody.slice(0, idx)}[[${targetTitle}]]${sourceBody.slice(end)}`
    }
    searchFrom = end
  }
  return null
}

function getAllFolders(rt: WikiRuntime): string[] {
  const extra = new Set<string>()
  for (const p of rt.state.pages) {
    if (!rt.folders.includes(p.folder)) extra.add(p.folder)
  }
  return [...rt.folders, ...extra]
}

function renderSidebar(rt: WikiRuntime): void {
  const countEl = el(rt, 'wk-tree-count')
  if (countEl) countEl.textContent = String(rt.state.pages.length)

  const homeBtn = rt.root.querySelector<HTMLButtonElement>(
    '.wk-side-top-links [data-open-home]'
  )
  const graphBtn = rt.root.querySelector<HTMLButtonElement>(
    '.wk-side-top-links [data-set-view="graph"]'
  )
  if (homeBtn) {
    const active = rt.view === 'home'
    homeBtn.classList.toggle('is-active', active)
    if (active) homeBtn.setAttribute('aria-current', 'page')
    else homeBtn.removeAttribute('aria-current')
  }
  if (graphBtn) {
    const active = rt.view === 'graph'
    graphBtn.classList.toggle('is-active', active)
    if (active) graphBtn.setAttribute('aria-current', 'page')
    else graphBtn.removeAttribute('aria-current')
  }

  const treeEl = el(rt, 'wk-tree-list')
  if (!treeEl) return

  const q = rt.treeQuery.trim().toLowerCase()
  const folders = getAllFolders(rt)
  const parts: string[] = []

  for (const folder of folders) {
    const pages = rt.state.pages.filter((p) => {
      if (p.folder !== folder) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.folder.toLowerCase().includes(q)
      )
    })
    if (q && pages.length === 0) continue

    const collapsed = !q && rt.state.collapsedFolders.includes(folder)
    const rowsHtml = pages
      .map((page) => {
        const isActive =
          rt.activePageId === page.id &&
          rt.view !== 'home' &&
          !(
            rt.view === 'graph' &&
            rt.graphScope === 'global' &&
            !rt.activePageId
          )
        const flag =
          page.status !== 'verified'
            ? `<span class='wk-flag is-${page.status}' title='${esc(STATUS_LABELS[page.status])}'></span>`
            : ''
        return `<button type='button' class='wk-page-row${isActive ? ' is-active' : ''}' data-open-page='${esc(page.id)}'${isActive ? " aria-current='page'" : ''}><svg class='icon wk-page-ic' width='14' height='14' fill='currentColor' aria-hidden='true'><use href='#ph-file-text'></use></svg><span class='wk-page-name'>${esc(page.title)}</span>${flag}</button>`
      })
      .join('')

    parts.push(
      `<div class='wk-folder' data-folder='${esc(folder)}' data-collapsed='${collapsed ? 'true' : 'false'}'>` +
        `<button type='button' class='wk-folder-btn' data-toggle-folder='${esc(folder)}' aria-expanded='${collapsed ? 'false' : 'true'}'>` +
        `<svg class='icon wk-caret' width='12' height='12' fill='currentColor' aria-hidden='true'><use href='#ph-caret-down'></use></svg>` +
        `<span>${esc(folder)}</span><small>${pages.length}</small></button>` +
        `<div class='wk-folder-items'>${rowsHtml}</div></div>`
    )
  }

  treeEl.innerHTML =
    parts.length > 0
      ? parts.join('')
      : `<p class='wk-empty-note' style='padding:8px'>No matching pages.</p>`
  wireWikiDynamic(treeEl)
}

function renderTopbar(rt: WikiRuntime): void {
  const page = getActivePage(rt)
  const sep1 = el(rt, 'wk-crumb-sep-1')
  const folderEl = el(rt, 'wk-crumb-folder')
  const sep2 = el(rt, 'wk-crumb-sep-2')
  const titleEl = el(rt, 'wk-crumb-title')
  const modeTabs = el(rt, 'wk-mode-tabs')
  const copyBtn = el(rt, 'wk-copy-link-btn')
  const pinBtn = el(rt, 'wk-pin-btn')
  const fontBtn = el(rt, 'wk-font-toggle-btn')
  const exportBtn = el(rt, 'wk-export-md-btn')

  if (rt.view === 'home') {
    if (sep1) sep1.hidden = true
    if (folderEl) folderEl.hidden = true
    if (sep2) sep2.hidden = false
    if (titleEl) titleEl.textContent = 'Overview'
    if (modeTabs) modeTabs.hidden = true
    if (copyBtn) copyBtn.hidden = true
    if (pinBtn) pinBtn.hidden = true
    if (fontBtn) fontBtn.hidden = true
    if (exportBtn) exportBtn.hidden = true
    return
  }

  if (rt.view === 'graph' && !page) {
    if (sep1) sep1.hidden = true
    if (folderEl) folderEl.hidden = true
    if (sep2) sep2.hidden = false
    if (titleEl) titleEl.textContent = 'Knowledge graph'
    if (modeTabs) modeTabs.hidden = true
    if (copyBtn) copyBtn.hidden = true
    if (pinBtn) pinBtn.hidden = true
    if (fontBtn) fontBtn.hidden = true
    if (exportBtn) exportBtn.hidden = true
    return
  }

  if (!page) return

  if (sep1) sep1.hidden = false
  if (folderEl) {
    folderEl.textContent = page.folder
    folderEl.hidden = false
  }
  if (sep2) sep2.hidden = false
  if (titleEl) titleEl.textContent = page.title
  if (modeTabs) {
    modeTabs.hidden = false
    for (const btn of modeTabs.querySelectorAll<HTMLButtonElement>(
      '[data-set-view]'
    )) {
      btn.setAttribute(
        'aria-pressed',
        btn.dataset.setView === rt.view ? 'true' : 'false'
      )
    }
  }
  if (copyBtn) copyBtn.hidden = false
  if (pinBtn) {
    pinBtn.hidden = false
    pinBtn.setAttribute(
      'aria-pressed',
      page.pinned ? 'true' : 'false'
    )
    pinBtn.title = page.pinned ? 'Unpin page' : 'Pin page'
  }
  if (fontBtn) {
    fontBtn.hidden = false
    fontBtn.setAttribute(
      'aria-pressed',
      rt.state.readerFont === 'serif' ? 'true' : 'false'
    )
    fontBtn.title =
      rt.state.readerFont === 'serif'
        ? 'Switch to sans-serif font'
        : 'Switch to serif font'
  }
  if (exportBtn) exportBtn.hidden = false
}

function renderHome(rt: WikiRuntime): void {
  const health = getHealthStats(rt.state.pages)
  const stripEl = el(rt, 'wk-health-strip')
  if (stripEl) {
    stripEl.innerHTML =
      `<span><strong>${health.total}</strong> docs</span>` +
      `<span aria-hidden='true'>·</span>` +
      `<span class='is-verified'><strong>${health.verified}</strong> verified</span>` +
      `<span aria-hidden='true'>·</span>` +
      `<button type='button' class='wk-health-btn is-stale' data-filter-status='stale'><strong>${health.stale}</strong> needs review</button>` +
      `<span aria-hidden='true'>·</span>` +
      `<button type='button' class='wk-health-btn is-draft' data-filter-status='draft'><strong>${health.draft}</strong> draft</button>` +
      `<span aria-hidden='true'>·</span>` +
      `<button type='button' class='wk-health-btn' data-set-view='graph'><strong>${health.orphans}</strong> unlinked</button>`
    wireWikiDynamic(stripEl)
  }

  const contentEl = el(rt, 'wk-home-content')
  if (!contentEl) {return}

  if (rt.homeStatusFilter) {
    const filtered = rt.state.pages.filter(
      (p) => p.status === rt.homeStatusFilter
    )
    const label = STATUS_LABELS[rt.homeStatusFilter]
    const rows =
      filtered.length > 0
        ? filtered
            .map((p) => {
              const author = getMember(rt, p.authorId)
              return (
                `<div class='wk-review-row'>` +
                `<button type='button' class='wk-review-title' data-open-page='${esc(p.id)}'>${esc(p.title)}</button>` +
                `<span class='wk-review-meta'>${esc(p.folder)} · ${esc(author.name)} · Updated ${esc(formatShortDate(p.updatedAt))}</span>` +
                (p.status !== 'verified'
                  ? `<button type='button' class='wk-text-action' data-quick-verify='${esc(p.id)}'>Mark verified</button>`
                  : '') +
                `</div>`
              )
            })
            .join('')
        : `<p class='wk-empty-note'>No ${esc(label.toLowerCase())} pages right now.</p>`

    contentEl.innerHTML =
      `<section class='wk-review-box' aria-label='${esc(label)} pages'>` +
      `<div class='wk-review-head'>` +
      `<svg class='icon' width='16' height='16' fill='currentColor' aria-hidden='true'><use href='#ph-magnifying-glass'></use></svg>` +
      `<strong>${esc(label)} (${filtered.length})</strong>` +
      `<span class='wk-grow'></span>` +
      `<button type='button' class='wk-text-action' data-clear-home-filter=''>Show all</button>` +
      `</div>` +
      `<div class='wk-review-list'>${rows}</div>` +
      `</section>`
    wireWikiDynamic(contentEl)
    return
  }

  const stalePages = rt.state.pages.filter(
    (p) => p.status === 'stale'
  )
  const pinnedPages = rt.state.pages.filter((p) => p.pinned)
  const folders = getAllFolders(rt)

  const staleHtml =
    stalePages.length > 0
      ? `<section class='wk-review-box' aria-label='Docs needing review'>` +
        `<div class='wk-review-head'>` +
        `<svg class='icon' width='16' height='16' fill='currentColor' aria-hidden='true'><use href='#ph-warning-circle'></use></svg>` +
        `<strong>Needs review</strong>` +
        `<span>Check accuracy or update before sharing</span></div>` +
        `<div class='wk-review-list'>` +
        stalePages
          .map(
            (p) =>
              `<div class='wk-review-row'>` +
              `<button type='button' class='wk-review-title' data-open-page='${esc(p.id)}'>${esc(p.title)}</button>` +
              `<span class='wk-review-meta'>${esc(p.folder)} · Updated ${esc(formatShortDate(p.updatedAt))}</span>` +
              `<button type='button' class='wk-text-action' data-quick-verify='${esc(p.id)}'>Mark verified</button>` +
              `</div>`
          )
          .join('') +
        `</div></section>`
      : ''

  const pinnedHtml =
    pinnedPages.length > 0
      ? `<section class='wk-home-sec'>` +
        `<h2 class='wk-home-sec-title'>Pinned guides</h2>` +
        `<div class='wk-pin-grid'>` +
        pinnedPages
          .map(
            (p) =>
              `<button type='button' class='wk-pin-card' data-open-page='${esc(p.id)}'>` +
              `<span class='wk-pin-space'>${esc(p.folder)}</span>` +
              `<strong>${esc(p.title)}</strong>` +
              `<p>${esc(extractExcerpt(p.body, 110))}</p>` +
              `<span class='wk-pin-meta'>${esc(STATUS_LABELS[p.status])} · ${esc(formatShortDate(p.updatedAt))}</span>` +
              `</button>`
          )
          .join('') +
        `</div></section>`
      : ''

  const spacesHtml =
    `<section class='wk-home-sec'>` +
    `<h2 class='wk-home-sec-title'>Spaces</h2>` +
    `<div class='wk-spaces-grid'>` +
    folders
      .map((folder) => {
        const docs = rt.state.pages.filter((p) => p.folder === folder)
        if (docs.length === 0) return ''
        return (
          `<div class='wk-space-col'>` +
          `<h3>${esc(folder)} <small>${docs.length}</small></h3>` +
          `<ul>` +
          docs
            .map(
              (p) =>
                `<li><button type='button' class='wk-space-link' data-open-page='${esc(p.id)}'>` +
                `<span>${esc(p.title)}</span>` +
                `<small class='wk-status-txt is-${p.status}'>${esc(p.status === 'verified' ? formatShortDate(p.updatedAt) : STATUS_LABELS[p.status])}</small>` +
                `</button></li>`
            )
            .join('') +
          `</ul></div>`
        )
      })
      .join('') +
    `</div></section>`

  contentEl.innerHTML = `${staleHtml}${pinnedHtml}${spacesHtml}`
  wireWikiDynamic(contentEl)
}

function renderAside(rt: WikiRuntime): void {
  const asideTabs = el(rt, 'wk-aside-tabs')
  const staticTitle = el(rt, 'wk-aside-static-title')
  const asideHome = el(rt, 'wk-aside-home')
  const asideDoc = el(rt, 'wk-aside-doc')
  const asideOutline = el(rt, 'wk-aside-outline')
  const asideLinks = el(rt, 'wk-aside-links')
  const recentEl = el(rt, 'wk-aside-recent')

  if (recentEl) {
    const recent = rt.state.pages
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 5)
    recentEl.innerHTML = recent
      .map((p) => {
        const author = getMember(rt, p.authorId)
        return (
          `<button type='button' class='wk-recent-row' data-open-page='${esc(p.id)}'>` +
          `<strong>${esc(p.title)}</strong>` +
          `<span>${esc(author.name)} · ${esc(formatShortDate(p.updatedAt))}</span>` +
          `</button>`
        )
      })
      .join('')
    wireWikiDynamic(recentEl)
  }

  const page = getActivePage(rt)
  const showDocAside =
    page !== null &&
    rt.view !== 'home' &&
    !(rt.view === 'graph' && !page)

  if (!showDocAside) {
    if (asideTabs) asideTabs.hidden = true
    if (staticTitle) {
      staticTitle.hidden = false
      staticTitle.textContent =
        rt.view === 'graph' ? 'Graph activity' : 'Activity'
    }
    if (asideHome) asideHome.hidden = false
    if (asideDoc) asideDoc.hidden = true
    return
  }

  if (asideTabs) {
    asideTabs.hidden = false
    for (const btn of asideTabs.querySelectorAll<HTMLButtonElement>(
      '[data-aside-tab]'
    )) {
      btn.setAttribute(
        'aria-pressed',
        btn.dataset.asideTab === rt.asideTab ? 'true' : 'false'
      )
    }
  }
  if (staticTitle) staticTitle.hidden = true
  if (asideHome) asideHome.hidden = true
  if (asideDoc) asideDoc.hidden = false
  if (asideOutline) asideOutline.hidden = rt.asideTab !== 'outline'
  if (asideLinks) asideLinks.hidden = rt.asideTab !== 'links'

  const backlinks = findBacklinks(page, rt.state.pages)
  const mentions = findUnlinkedMentions(page, rt.state.pages)
  const outgoingLabels = extractWikiLinks(page.body)
  const linkBadge = el(rt, 'wk-links-badge')
  if (linkBadge) {
    linkBadge.textContent = String(
      backlinks.length + outgoingLabels.length + mentions.length
    )
  }

  // Outline tab
  const tocEl = el(rt, 'wk-toc-list')
  if (tocEl) {
    const headings = extractHeadings(page.body)
    tocEl.innerHTML =
      headings.length > 0
        ? headings
            .map(
              (h) =>
                `<button type='button' class='wk-toc-btn${h.level === 3 ? ' is-h3' : ''}' data-jump-heading='sec-${esc(h.id)}'>${esc(h.text)}</button>`
            )
            .join('')
        : `<p class='wk-empty-note'>No section headings yet.</p>`
    wireWikiDynamic(tocEl)
  }

  const infoEl = el(rt, 'wk-doc-info')
  if (infoEl) {
    const author = getMember(rt, page.authorId)
    const folders = getAllFolders(rt)
    const folderOptions = folders
      .map(
        (f) =>
          `<option value='${esc(f)}'${f === page.folder ? ' selected' : ''}>${esc(f)}</option>`
      )
      .join('')
    infoEl.innerHTML =
      `<div class='wk-info-grid'>` +
      `<div class='wk-info-row'><span>Owner</span><strong>${esc(author.name)}</strong></div>` +
      `<div class='wk-info-row'><span>Updated</span><strong>${esc(formatShortDate(page.updatedAt))}</strong></div>` +
      `<div class='wk-info-row'><span>Revisions</span><strong>${page.revisions.length}</strong></div>` +
      `<div class='wk-info-row'><span>Length</span><strong>${countWords(page.body)} words · ${estimateReadMin(page.body)} min</strong></div>` +
      `<div class='wk-info-row'><span>Space</span><select class='wk-info-select' id='wk-meta-folder' aria-label='Page space'>${folderOptions}</select></div>` +
      `<div class='wk-info-row'><span>Status</span><select class='wk-info-select' id='wk-meta-status' aria-label='Page status'>` +
      `<option value='verified'${page.status === 'verified' ? ' selected' : ''}>Verified</option>` +
      `<option value='stale'${page.status === 'stale' ? ' selected' : ''}>Needs review</option>` +
      `<option value='draft'${page.status === 'draft' ? ' selected' : ''}>Draft</option>` +
      `</select></div>` +
      `</div>`
    wireWikiDynamic(infoEl)
  }

  const verifyBtn = el<HTMLButtonElement>(rt, 'wk-verify-btn')
  if (verifyBtn) {
    verifyBtn.hidden = page.status === 'verified'
  }

  const deleteBtn = el<HTMLButtonElement>(rt, 'wk-delete-btn')
  if (deleteBtn) {
    deleteBtn.hidden = rt.state.pages.length <= 1
    const label = deleteBtn.querySelector('span')
    if (label) {
      label.textContent =
        rt.confirmDeleteId === page.id
          ? 'Click again to delete'
          : 'Delete page'
    }
  }

  const resetBtn = el<HTMLButtonElement>(rt, 'wk-reset-vault-btn')
  if (resetBtn) {
    const label = resetBtn.querySelector('span')
    if (label) {
      label.textContent = rt.confirmReset
        ? 'Click again to reset all'
        : 'Reset local edits'
    }
  }

  // Links tab
  if (asideLinks) {
    const incomingHtml =
      `<section class='wk-aside-sec'>` +
      `<h3 class='wk-aside-label'>Incoming backlinks (${backlinks.length})</h3>` +
      (backlinks.length > 0
        ? `<div class='wk-aside-list'>` +
          backlinks
            .map(
              (bl) =>
                `<button type='button' class='wk-link-item' data-open-page='${esc(bl.pageId)}'>` +
                `<div class='wk-link-item-head'><strong>${esc(bl.title)}</strong></div>` +
                `<p>${esc(bl.snippet)}</p></button>`
            )
            .join('') +
          `</div>`
        : `<p class='wk-empty-note'>No other pages link here yet.</p>`) +
      `</section>`

    const outgoingHtml =
      `<section class='wk-aside-sec'>` +
      `<h3 class='wk-aside-label'>Outgoing links (${outgoingLabels.length})</h3>` +
      (outgoingLabels.length > 0
        ? `<div class='wk-aside-list'>` +
          outgoingLabels
            .map((label) => {
              const target = resolvePageByTitle(label, rt.state.pages)
              if (target) {
                return (
                  `<button type='button' class='wk-link-item' data-open-page='${esc(target.id)}'>` +
                  `<strong>${esc(target.title)}</strong>` +
                  `<p>${esc(target.folder)} · ${esc(STATUS_LABELS[target.status])}</p>` +
                  `</button>`
                )
              }
              return (
                `<div class='wk-link-item'>` +
                `<div class='wk-link-item-head'><strong>${esc(label)}</strong>` +
                `<button type='button' class='wk-text-action' data-create-missing='${esc(label)}'>+ Create</button></div>` +
                `<p>Missing page — click Create to draft it.</p></div>`
              )
            })
            .join('') +
          `</div>`
        : `<p class='wk-empty-note'>Add [[Page Title]] in the editor to connect docs.</p>`) +
      `</section>`

    const mentionsHtml =
      `<section class='wk-aside-sec'>` +
      `<h3 class='wk-aside-label'>Unlinked mentions (${mentions.length})</h3>` +
      (mentions.length > 0
        ? `<div class='wk-aside-list'>` +
          mentions
            .map(
              (m) =>
                `<div class='wk-link-item'>` +
                `<div class='wk-link-item-head'>` +
                `<button type='button' class='wk-link' data-open-page='${esc(m.pageId)}'>${esc(m.title)}</button>` +
                `<button type='button' class='wk-text-action' data-link-mention='${esc(m.pageId)}'>Link it</button>` +
                `</div>` +
                `<p>${esc(m.snippet)}</p></div>`
            )
            .join('') +
          `</div>`
        : `<p class='wk-empty-note'>No plain-text mentions found.</p>`) +
      `</section>`

    asideLinks.innerHTML = `${incomingHtml}${outgoingHtml}${mentionsHtml}`
    wireWikiDynamic(asideLinks)
  }
}

function renderReader(rt: WikiRuntime): void {
  const mount = el(rt, 'wk-doc-mount')
  const page = getActivePage(rt)
  if (!mount || !page) return

  const author = getMember(rt, page.authorId)
  const readMin = estimateReadMin(page.body)
  const backlinks = findBacklinks(page, rt.state.pages)
  const { prev, next } = getAdjacentPages(page.id, rt.state.pages)

  const staleBanner =
    page.status === 'stale'
      ? `<div class='wk-stale-banner'>` +
        `<div><strong>Needs review</strong><span>Last updated ${esc(formatShortDate(page.updatedAt))}. Verify accuracy before sharing.</span></div>` +
        `<div class='wk-stale-actions'>` +
        `<button type='button' class='wk-ghost-btn' data-set-view='edit'>Edit</button>` +
        `<button type='button' class='wk-primary-btn' data-quick-verify='${esc(page.id)}'>Verify today</button>` +
        `</div></div>`
      : ''

  const bannerHtml = page.banner
    ? `<figure class='wk-doc-banner'><img src='${esc(page.banner)}' alt='' /></figure>`
    : ''

  const statusText =
    page.status === 'verified'
      ? `Verified ${formatShortDate(page.updatedAt)}`
      : `${STATUS_LABELS[page.status]} · ${formatShortDate(page.updatedAt)}`

  const headerHtml =
    `<header class='wk-doc-header'>` +
    `<div class='wk-doc-kicker'>` +
    `<span class='wk-doc-space'>${esc(page.folder)}</span>` +
    `<span aria-hidden='true'>·</span>` +
    `<span class='wk-status-txt is-${page.status}'>${esc(statusText)}</span>` +
    `<span aria-hidden='true'>·</span>` +
    `<span>${readMin} min read</span>` +
    `</div>` +
    `<h1 class='wk-doc-title'>${esc(page.title)}</h1>` +
    `<div class='wk-doc-byline'>` +
    `<img src='${esc(author.avatar)}' alt='' referrerPolicy='no-referrer' class='wk-avatar xs${author.illus ? ' is-illus' : ''}' />` +
    `<strong>${esc(author.name)}</strong>` +
    `<span aria-hidden='true'>·</span>` +
    `<span>${esc(author.role)}</span>` +
    `</div></header>`

  const proseHtml = `<div class='wk-prose'>${renderMarkdownHtml(page.body, rt.state.pages)}</div>`

  const backlinksHtml =
    backlinks.length > 0
      ? `<section class='wk-backlinks-foot'>` +
        `<h3>Referenced by ${backlinks.length} ${backlinks.length === 1 ? 'page' : 'pages'}</h3>` +
        `<div class='wk-bl-grid'>` +
        backlinks
          .map(
            (bl) =>
              `<button type='button' class='wk-bl-card' data-open-page='${esc(bl.pageId)}'>` +
              `<strong>${esc(bl.title)}</strong>` +
              `<span>${esc(bl.snippet)}</span></button>`
          )
          .join('') +
        `</div></section>`
      : ''

  const pagerHtml =
    prev || next
      ? `<nav class='wk-pager' aria-label='Adjacent pages'>` +
        (prev
          ? `<button type='button' class='wk-pager-btn' data-open-page='${esc(prev.id)}'><span>← Previous</span><strong>${esc(prev.title)}</strong></button>`
          : `<span></span>`) +
        (next
          ? `<button type='button' class='wk-pager-btn is-next' data-open-page='${esc(next.id)}'><span>Next →</span><strong>${esc(next.title)}</strong></button>`
          : `<span></span>`) +
        `</nav>`
      : ''

  mount.innerHTML = `${staleBanner}${bannerHtml}${headerHtml}${proseHtml}${backlinksHtml}${pagerHtml}`
  wireWikiDynamic(mount)
  updateScrollSpy(rt)
}

function updateScrollSpy(rt: WikiRuntime): void {
  if (rt.view !== 'read') return
  const scroller = el(rt, 'wk-view-read')
  const tocEl = el(rt, 'wk-toc-list')
  if (!scroller || !tocEl) return

  const headings = Array.from(
    scroller.querySelectorAll<HTMLElement>(
      '.wk-prose h2, .wk-prose h3'
    )
  )
  if (headings.length === 0) return

  const topOffset = scroller.getBoundingClientRect().top + 80
  let currentId = headings[0].id
  for (const h of headings) {
    if (h.getBoundingClientRect().top <= topOffset) {
      currentId = h.id
    } else {
      break
    }
  }
  for (const btn of tocEl.querySelectorAll<HTMLButtonElement>(
    '[data-jump-heading]'
  )) {
    btn.setAttribute(
      'data-active',
      btn.dataset.jumpHeading === currentId ? 'true' : 'false'
    )
  }
}

function updateEditorPreview(rt: WikiRuntime): void {
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const prevTitle = el(rt, 'wk-ed-prev-title')
  const prevBody = el(rt, 'wk-ed-prev-body')
  const statsEl = el(rt, 'wk-ed-stats')

  const title = titleIn?.value ?? ''
  const body = bodyIn?.value ?? ''
  if (prevTitle) prevTitle.textContent = title || 'Untitled page'
  if (prevBody) {
    prevBody.innerHTML = renderMarkdownHtml(body, rt.state.pages)
  }
  if (statsEl) {
    const words = countWords(body)
    statsEl.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${estimateReadMin(body)} min read`
  }
}

function renderEditor(rt: WikiRuntime): void {
  const page = getActivePage(rt)
  if (!page) return

  const grid = el(rt, 'wk-ed-grid')
  if (grid) grid.dataset.pane = rt.editorPane

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-editor-pane]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.editorPane === rt.editorPane ? 'true' : 'false'
    )
  }

  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (titleIn) titleIn.value = page.title
  if (bodyIn) bodyIn.value = page.body
  rt.editorBaselineTitle = page.title
  rt.editorBaselineBody = page.body
  rt.editorDirty = false

  const stateEl = el(rt, 'wk-ed-state')
  if (stateEl) stateEl.textContent = 'Saved locally'

  hideSuggest(rt)
  updateEditorPreview(rt)
}

function scheduleEditorAutosave(rt: WikiRuntime): void {
  const page = getActivePage(rt)
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const stateEl = el(rt, 'wk-ed-state')
  if (!page || !titleIn || !bodyIn) return

  rt.editorDirty = true
  if (stateEl) stateEl.textContent = 'Saving…'
  if (rt.autosaveTimer !== null) window.clearTimeout(rt.autosaveTimer)

  rt.autosaveTimer = window.setTimeout(() => {
    const target = getActivePage(rt)
    if (!target) return
    const nextTitle = titleIn.value.trim() || 'Untitled page'
    target.title = nextTitle
    target.body = bodyIn.value
    target.updatedAt = todayIso()
    saveState(rt)
    renderSidebar(rt)
    renderTopbar(rt)
    renderAside(rt)
    if (stateEl) stateEl.textContent = 'Saved locally'
    rt.autosaveTimer = null
  }, 260)
}

function insertAtSelection(
  textarea: HTMLTextAreaElement,
  before: string,
  after = '',
  placeholder = ''
): void {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = textarea.value.slice(start, end) || placeholder
  const replacement = `${before}${selected}${after}`
  textarea.setRangeText(replacement, start, end, 'end')
  textarea.focus()
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
}

function hideSuggest(rt: WikiRuntime): void {
  const box = el(rt, 'wk-suggest')
  if (box) box.hidden = true
  rt.suggestItems = []
  rt.suggestIndex = 0
  rt.suggestStart = -1
}

function updateSuggest(rt: WikiRuntime): void {
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const box = el(rt, 'wk-suggest')
  if (!bodyIn || !box) return

  const cursor = bodyIn.selectionStart
  const before = bodyIn.value.slice(0, cursor)
  const openIdx = before.lastIndexOf('[[')
  if (openIdx === -1) {
    hideSuggest(rt)
    return
  }
  const query = before.slice(openIdx + 2)
  if (query.includes(']]') || query.includes('\n')) {
    hideSuggest(rt)
    return
  }

  const lower = query.toLowerCase()
  const items = rt.state.pages
    .filter(
      (p) =>
        p.id !== rt.activePageId &&
        (!lower ||
          p.title.toLowerCase().includes(lower) ||
          p.folder.toLowerCase().includes(lower))
    )
    .slice(0, 6)

  if (items.length === 0) {
    hideSuggest(rt)
    return
  }

  rt.suggestStart = openIdx
  rt.suggestItems = items
  rt.suggestIndex = Math.min(rt.suggestIndex, items.length - 1)
  box.innerHTML = items
    .map(
      (p, i) =>
        `<button type='button' class='wk-suggest-item' role='option' aria-selected='${i === rt.suggestIndex ? 'true' : 'false'}' data-suggest-pick='${i}'>` +
        `<strong>${esc(p.title)}</strong><small>${esc(p.folder)}</small></button>`
    )
    .join('')
  wireWikiDynamic(box)
  box.hidden = false
}

function pickSuggest(rt: WikiRuntime, index: number): void {
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const item = rt.suggestItems[index]
  if (!bodyIn || !item || rt.suggestStart === -1) return
  const cursor = bodyIn.selectionStart
  const replacement = `[[${item.title}]]`
  bodyIn.setRangeText(replacement, rt.suggestStart, cursor, 'end')
  hideSuggest(rt)
  bodyIn.focus()
  bodyIn.dispatchEvent(new Event('input', { bubbles: true }))
}

function renderDiff(rt: WikiRuntime): void {
  const page = getActivePage(rt)
  const fromSel = el<HTMLSelectElement>(rt, 'wk-diff-from')
  const toSel = el<HTMLSelectElement>(rt, 'wk-diff-to')
  const addEl = el(rt, 'wk-diff-add')
  const delEl = el(rt, 'wk-diff-del')
  const mount = el(rt, 'wk-diff-mount')
  if (!page || !fromSel || !toSel || !mount) return

  const revs = page.revisions
  if (revs.length === 0) {
    mount.innerHTML = `<p class='wk-empty-note'>No revisions saved yet.</p>`
    return
  }

  if (!rt.diffFromId || !revs.some((r) => r.id === rt.diffFromId)) {
    rt.diffFromId =
      revs.length > 1 ? revs[revs.length - 2].id : revs[0].id
  }
  if (!rt.diffToId || !revs.some((r) => r.id === rt.diffToId)) {
    rt.diffToId = revs[revs.length - 1].id
  }

  const optionsHtml = revs
    .map((r) => `${r.id} · ${formatShortDate(r.date)} — ${r.note}`)
    .map(
      (label, i) =>
        `<option value='${esc(revs[i].id)}'>${esc(label)}</option>`
    )
    .join('')

  fromSel.innerHTML = optionsHtml
  toSel.innerHTML = optionsHtml
  fromSel.value = rt.diffFromId
  toSel.value = rt.diffToId

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-diff-mode]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.diffMode === rt.diffMode ? 'true' : 'false'
    )
  }

  const fromRev = revs.find((r) => r.id === rt.diffFromId) ?? revs[0]
  const toRev =
    revs.find((r) => r.id === rt.diffToId) ?? revs[revs.length - 1]
  const fromBody = getRevisionBody(page, fromRev.id)
  const toBody = getRevisionBody(page, toRev.id)
  const diff = computeLineDiff(fromBody, toBody)

  if (addEl) addEl.textContent = `+${diff.added}`
  if (delEl) delEl.textContent = `−${diff.removed}`

  const toAuthor = getMember(rt, toRev.authorId)
  const metaHtml =
    `<div class='wk-diff-meta-row'>` +
    `<strong>${esc(toRev.id)}</strong> · ${esc(toAuthor.name)} on ${esc(formatShortDate(toRev.date))} — ${esc(toRev.note)}` +
    `</div>`

  if (diff.added === 0 && diff.removed === 0) {
    mount.innerHTML = `${metaHtml}<p class='wk-empty-note'>No differences between the selected revisions. Save a new revision from the Edit view to compare changes.</p>`
    return
  }

  if (rt.diffMode === 'unified') {
    const rowsHtml = diff.rows
      .map((row) => {
        const prefix =
          row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : ' '
        return (
          `<tr class='wk-diff-row is-${row.kind}'>` +
          `<td class='wk-diff-num'>${row.a}</td>` +
          `<td class='wk-diff-num'>${row.b}</td>` +
          `<td>${prefix} ${esc(row.txt)}</td></tr>`
        )
      })
      .join('')
    mount.innerHTML = `${metaHtml}<table class='wk-diff-table'><tbody>${rowsHtml}</tbody></table>`
    return
  }

  const leftRows: string[] = []
  const rightRows: string[] = []
  for (const row of diff.rows) {
    if (row.kind === 'ctx') {
      leftRows.push(
        `<tr class='wk-diff-row'><td class='wk-diff-num'>${row.a}</td><td>${esc(row.txt)}</td></tr>`
      )
      rightRows.push(
        `<tr class='wk-diff-row'><td class='wk-diff-num'>${row.b}</td><td>${esc(row.txt)}</td></tr>`
      )
    } else if (row.kind === 'del') {
      leftRows.push(
        `<tr class='wk-diff-row is-del'><td class='wk-diff-num'>${row.a}</td><td>− ${esc(row.txt)}</td></tr>`
      )
      rightRows.push(
        `<tr class='wk-diff-row'><td class='wk-diff-num'></td><td> </td></tr>`
      )
    } else {
      leftRows.push(
        `<tr class='wk-diff-row'><td class='wk-diff-num'></td><td> </td></tr>`
      )
      rightRows.push(
        `<tr class='wk-diff-row is-add'><td class='wk-diff-num'>${row.b}</td><td>+ ${esc(row.txt)}</td></tr>`
      )
    }
  }

  mount.innerHTML =
    `${metaHtml}<div class='wk-diff-side'>` +
    `<table class='wk-diff-table'><tbody>${leftRows.join('')}</tbody></table>` +
    `<table class='wk-diff-table'><tbody>${rightRows.join('')}</tbody></table>` +
    `</div>`
}

function renderGraph(rt: WikiRuntime): void {
  const svg = el(rt, 'wk-graph-svg')
  const statEl = el(rt, 'wk-graph-stat')
  if (!svg) return

  const effectiveScope: 'global' | 'local' =
    rt.graphScope === 'local' && rt.activePageId ? 'local' : 'global'

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-graph-scope]'
  )) {
    const scope = btn.dataset.graphScope as 'global' | 'local'
    btn.setAttribute(
      'aria-pressed',
      scope === effectiveScope ? 'true' : 'false'
    )
    if (scope === 'local') {
      btn.disabled = !rt.activePageId
    }
  }

  const { nodes, edges } = computeGraphLayout(
    rt.state.pages,
    rt.activePageId,
    effectiveScope,
    820,
    520
  )
  const orphans = findOrphanPages(rt.state.pages).length
  if (statEl) {
    statEl.textContent = `${nodes.length} pages · ${edges.length} links · ${orphans} unlinked`
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  svg.replaceChildren()

  const edgeGroup = document.createElementNS(SVG_NS, 'g')
  const edgeEls: SVGLineElement[] = []
  for (const e of edges) {
    const a = nodeMap.get(e.source)
    const b = nodeMap.get(e.target)
    if (!a || !b) continue
    const line = document.createElementNS(SVG_NS, 'line')
    line.setAttribute('x1', String(a.x))
    line.setAttribute('y1', String(a.y))
    line.setAttribute('x2', String(b.x))
    line.setAttribute('y2', String(b.y))
    line.setAttribute('class', 'wk-g-edge')
    line.dataset.source = e.source
    line.dataset.target = e.target
    edgeGroup.append(line)
    edgeEls.push(line)
  }
  svg.append(edgeGroup)

  const nodeGroup = document.createElementNS(SVG_NS, 'g')
  const nodeEls: SVGGElement[] = []
  for (const n of nodes) {
    const g = document.createElementNS(SVG_NS, 'g')
    const classes = ['wk-g-node', `is-${n.status}`]
    if (n.orphan) classes.push('is-orphan')
    if (n.id === rt.activePageId) classes.push('is-focus')
    g.setAttribute('class', classes.join(' '))
    g.setAttribute('transform', `translate(${n.x}, ${n.y})`)
    g.setAttribute('role', 'button')
    g.setAttribute('tabindex', '0')
    g.setAttribute('aria-label', `Open ${n.title}`)
    g.dataset.nodeId = n.id

    const radius = Math.min(24, 11 + n.degree * 2.2)
    const circle = document.createElementNS(SVG_NS, 'circle')
    circle.setAttribute('r', String(radius))
    circle.setAttribute('class', 'wk-g-circle')

    const shortTitle =
      n.title.length > 26
        ? `${n.title.slice(0, 24).trimEnd()}…`
        : n.title
    const text = document.createElementNS(SVG_NS, 'text')
    text.setAttribute('y', String(radius + 16))
    text.setAttribute('class', 'wk-g-label')
    text.textContent = shortTitle

    g.append(circle, text)
    nodeGroup.append(g)
    nodeEls.push(g)
  }
  svg.append(nodeGroup)

  const setHighlight = (focusId: string | null): void => {
    if (!focusId) {
      for (const l of edgeEls) {
        l.classList.remove('is-dim', 'is-hi')
      }
      for (const g of nodeEls) g.classList.remove('is-dim')
      return
    }
    const connected = new Set([focusId])
    for (const l of edgeEls) {
      const hit =
        l.dataset.source === focusId || l.dataset.target === focusId
      l.classList.toggle('is-hi', hit)
      l.classList.toggle('is-dim', !hit)
      if (hit) {
        if (l.dataset.source) connected.add(l.dataset.source)
        if (l.dataset.target) connected.add(l.dataset.target)
      }
    }
    for (const g of nodeEls) {
      g.classList.toggle(
        'is-dim',
        !connected.has(g.dataset.nodeId ?? '')
      )
    }
  }

  for (const g of nodeEls) {
    const id = g.dataset.nodeId ?? ''
    g.onmouseenter = () => setHighlight(id)
    g.onmouseleave = () => setHighlight(null)
    g.onfocus = () => setHighlight(id)
    g.onblur = () => setHighlight(null)
    g.onclick = () => openPage(rt, id, 'read')
    g.onkeydown = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault()
        openPage(rt, id, 'read')
      }
    }
  }
}

function syncView(rt: WikiRuntime, skipUrl = false): void {
  rt.root.dataset.view = rt.view
  rt.root.dataset.readerFont = rt.state.readerFont

  const homeStage = el(rt, 'wk-view-home')
  const readStage = el(rt, 'wk-view-read')
  const editStage = el(rt, 'wk-view-edit')
  const diffStage = el(rt, 'wk-view-diff')
  const graphStage = el(rt, 'wk-view-graph')

  if (homeStage) homeStage.hidden = rt.view !== 'home'
  if (readStage) readStage.hidden = rt.view !== 'read'
  if (editStage) editStage.hidden = rt.view !== 'edit'
  if (diffStage) diffStage.hidden = rt.view !== 'diff'
  if (graphStage) graphStage.hidden = rt.view !== 'graph'

  renderSidebar(rt)
  renderTopbar(rt)
  renderAside(rt)

  if (rt.view === 'home') {
    renderHome(rt)
  } else if (rt.view === 'read') {
    renderReader(rt)
    if (readStage) readStage.scrollTop = 0
  } else if (rt.view === 'edit') {
    renderEditor(rt)
  } else if (rt.view === 'diff') {
    renderDiff(rt)
  } else if (rt.view === 'graph') {
    renderGraph(rt)
  }

  if (!skipUrl) syncUrl(rt)
}

function openHome(rt: WikiRuntime): void {
  rt.view = 'home'
  rt.activePageId = null
  rt.homeStatusFilter = null
  closeMobileDrawers(rt)
  syncView(rt)
}

function openPage(
  rt: WikiRuntime,
  pageId: string,
  mode: WikiViewMode = 'read'
): void {
  if (!rt.state.pages.some((p) => p.id === pageId)) {
    openHome(rt)
    return
  }
  rt.activePageId = pageId
  rt.view = mode === 'home' ? 'read' : mode
  rt.diffFromId = null
  rt.diffToId = null
  rt.confirmDeleteId = null
  closeMobileDrawers(rt)
  syncView(rt)
}

function openNewPageModal(rt: WikiRuntime, prefillTitle = ''): void {
  const modal = el(rt, 'wk-new-modal')
  const titleIn = el<HTMLInputElement>(rt, 'wk-np-title')
  const folderSel = el<HTMLSelectElement>(rt, 'wk-np-folder')
  const statusSel = el<HTMLSelectElement>(rt, 'wk-np-status')
  const tplSel = el<HTMLSelectElement>(rt, 'wk-np-template')
  if (!modal) return
  if (titleIn) titleIn.value = prefillTitle
  if (folderSel) {
    const active = getActivePage(rt)
    folderSel.value = active
      ? active.folder
      : (rt.folders[0] ?? 'Start Here')
  }
  if (statusSel) statusSel.value = 'draft'
  if (tplSel) tplSel.value = 'guide'
  modal.hidden = false
  window.setTimeout(() => titleIn?.focus(), 20)
}

function closeNewPageModal(rt: WikiRuntime): void {
  const modal = el(rt, 'wk-new-modal')
  if (modal) modal.hidden = true
}

function openCommitModal(rt: WikiRuntime): void {
  const modal = el(rt, 'wk-commit-modal')
  const noteIn = el<HTMLInputElement>(rt, 'wk-cm-note')
  if (!modal) return
  if (noteIn) noteIn.value = ''
  modal.hidden = false
  window.setTimeout(() => noteIn?.focus(), 20)
}

function closeCommitModal(rt: WikiRuntime): void {
  const modal = el(rt, 'wk-commit-modal')
  if (modal) modal.hidden = true
}

function renderPaletteList(rt: WikiRuntime, query: string): void {
  const listEl = el(rt, 'wk-pal-list')
  if (!listEl) return

  const q = query.trim().toLowerCase()
  const pageHits: PaletteEntry[] = searchVault(
    rt.state.pages,
    query
  ).map((h) => ({
    kind: 'page',
    id: `p:${h.pageId}`,
    title: h.title,
    meta:
      h.matchKind === 'title'
        ? h.folder
        : `${h.folder} · ${h.matchKind}`,
    snippet: h.snippet,
    pageId: h.pageId
  }))

  const allCommands: PaletteEntry[] = [
    {
      kind: 'command',
      id: 'cmd:home',
      title: 'Go to Overview',
      meta: 'Command',
      snippet: 'Open handbook hub and health stats',
      action: () => openHome(rt)
    },
    {
      kind: 'command',
      id: 'cmd:new',
      title: 'Create new page',
      meta: 'Command',
      snippet:
        'Start from blank, guide, proposal, or runbook template',
      action: () => openNewPageModal(rt)
    },
    {
      kind: 'command',
      id: 'cmd:graph',
      title: 'Open knowledge graph',
      meta: 'Command',
      snippet: 'Visualize page links and unlinked docs',
      action: () => {
        rt.view = 'graph'
        rt.graphScope = 'global'
        syncView(rt)
      }
    },
    {
      kind: 'command',
      id: 'cmd:export',
      title: 'Export backup JSON',
      meta: 'Command',
      snippet: 'Download all pages and revision history',
      action: () => {
        const bundle = {
          schema: 'wiki-vault-v2',
          exportedAt: new Date().toISOString(),
          pages: rt.state.pages
        }
        downloadFile(
          `wiki-backup-${todayIso()}.json`,
          JSON.stringify(bundle, null, 2),
          'application/json'
        )
        showToast(rt, 'Backup JSON downloaded')
      }
    }
  ]

  const cmdHits = q
    ? allCommands.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.snippet.toLowerCase().includes(q)
      )
    : allCommands.slice(0, 3)

  rt.paletteEntries = [...pageHits, ...cmdHits]
  rt.paletteIndex = Math.min(
    rt.paletteIndex,
    Math.max(0, rt.paletteEntries.length - 1)
  )

  if (rt.paletteEntries.length === 0) {
    listEl.innerHTML = `<p class='wk-empty-note' style='padding:14px'>No matching pages or commands.</p>`
    return
  }

  listEl.innerHTML = rt.paletteEntries
    .map(
      (entry, idx) =>
        `<button type='button' class='wk-pal-item' aria-selected='${idx === rt.paletteIndex ? 'true' : 'false'}' data-pal-pick='${idx}'>` +
        `<div class='wk-pal-item-head'><strong>${esc(entry.title)}</strong><small>${esc(entry.meta)}</small></div>` +
        `<span>${esc(entry.snippet)}</span></button>`
    )
    .join('')
  wireWikiDynamic(listEl)
}

function openPalette(rt: WikiRuntime): void {
  const modal = el(rt, 'wk-palette')
  const input = el<HTMLInputElement>(rt, 'wk-pal-input')
  if (!modal || !input) return
  input.value = ''
  rt.paletteIndex = 0
  renderPaletteList(rt, '')
  modal.hidden = false
  window.setTimeout(() => input.focus(), 20)
}

function closePalette(rt: WikiRuntime): void {
  const modal = el(rt, 'wk-palette')
  if (modal) modal.hidden = true
}

function runPaletteEntry(rt: WikiRuntime, idx: number): void {
  const entry = rt.paletteEntries[idx]
  if (!entry) return
  closePalette(rt)
  if (entry.kind === 'page' && entry.pageId) {
    openPage(rt, entry.pageId, 'read')
  } else if (entry.action) {
    entry.action()
  }
}

function exportVaultJson(rt: WikiRuntime): void {
  const bundle = {
    schema: 'wiki-vault-v2',
    exportedAt: new Date().toISOString(),
    pages: rt.state.pages
  }
  downloadFile(
    `wiki-backup-${todayIso()}.json`,
    JSON.stringify(bundle, null, 2),
    'application/json'
  )
  showToast(rt, 'Backup JSON downloaded')
}

export function onOpenPaletteClick(): void {
  if (activeWiki) {
    openPalette(activeWiki)
  }
}

export function onOpenHomeClick(): void {
  if (activeWiki) {
    openHome(activeWiki)
  }
}

export function onOpenPageClick(ev: Event): void {
  const rt = activeWiki
  const id = (ev.currentTarget as HTMLElement | null)?.dataset.openPage
  if (rt && id) {
    openPage(rt, id, 'read')
  }
}

export function onSetViewClick(ev: Event): void {
  const rt = activeWiki
  const nextView = (ev.currentTarget as HTMLElement | null)?.dataset
    .setView as WikiViewMode | undefined
  if (!rt || !nextView) {
    return
  }
  if (nextView === 'graph' && !rt.activePageId) {
    rt.graphScope = 'global'
  }
  rt.view = nextView
  closeMobileDrawers(rt)
  syncView(rt)
}

export function onToggleFolderClick(ev: Event): void {
  const rt = activeWiki
  const folder = (ev.currentTarget as HTMLElement | null)?.dataset
    .toggleFolder
  if (!rt || !folder) {
    return
  }
  const idx = rt.state.collapsedFolders.indexOf(folder)
  if (idx === -1) {
    rt.state.collapsedFolders.push(folder)
  } else {
    rt.state.collapsedFolders.splice(idx, 1)
  }
  saveState(rt)
  renderSidebar(rt)
}

export function onFilterStatusClick(ev: Event): void {
  const rt = activeWiki
  const status = (ev.currentTarget as HTMLElement | null)?.dataset
    .filterStatus as WikiStatus | undefined
  if (!rt || !status) {
    return
  }
  rt.homeStatusFilter = status
  renderHome(rt)
}

export function onClearHomeFilterClick(): void {
  if (!activeWiki) {
    return
  }
  activeWiki.homeStatusFilter = null
  renderHome(activeWiki)
}

export function onQuickVerifyClick(ev: Event): void {
  const rt = activeWiki
  const id = (ev.currentTarget as HTMLElement | null)?.dataset
    .quickVerify
  if (!rt || !id) {
    return
  }
  const page = rt.state.pages.find((p) => p.id === id)
  if (page) {
    page.status = 'verified'
    page.updatedAt = todayIso()
    saveState(rt)
    syncView(rt, true)
    showToast(rt, `Marked "${page.title}" verified`)
  }
}

function onCreateMissingClick(ev: Event): void {
  const rt = activeWiki
  const label = (ev.currentTarget as HTMLElement | null)?.dataset
    .createMissing
  if (rt && label) {
    openNewPageModal(rt, label)
  }
}

function onLinkMentionClick(ev: Event): void {
  const rt = activeWiki
  const id = (ev.currentTarget as HTMLElement | null)?.dataset
    .linkMention
  if (!rt || !id) {
    return
  }
  const page = getActivePage(rt)
  const src = rt.state.pages.find((p) => p.id === id)
  if (page && src) {
    const updated = linkFirstUnlinkedMention(src.body, page.title)
    if (updated) {
      src.body = updated
      src.updatedAt = todayIso()
      saveState(rt)
      renderAside(rt)
      if (rt.view === 'read') {
        renderReader(rt)
      }
      showToast(rt, `Linked from "${src.title}"`)
    }
  }
}

function onCopyCodeClick(ev: Event): void {
  const rt = activeWiki
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.copyCode
  if (!rt || !btn || !id) {
    return
  }
  const codeEl = rt.root.querySelector(`#wk-code-${id}`)
  const text = codeEl?.textContent ?? ''
  void navigator.clipboard?.writeText(text).catch(() => undefined)
  const orig = btn.textContent
  btn.textContent = 'Copied'
  window.setTimeout(() => {
    btn.textContent = orig ?? 'Copy'
  }, 1200)
}

export function onAsideTabClick(ev: Event): void {
  const rt = activeWiki
  const tab = (ev.currentTarget as HTMLElement | null)?.dataset
    .asideTab as 'outline' | 'links' | undefined
  if (!rt || !tab) {
    return
  }
  rt.asideTab = tab
  renderAside(rt)
}

function onJumpHeadingClick(ev: Event): void {
  const rt = activeWiki
  const id = (ev.currentTarget as HTMLElement | null)?.dataset
    .jumpHeading
  if (!rt || !id) {
    return
  }
  const scroller = el(rt, 'wk-view-read')
  const heading = scroller?.querySelector<HTMLElement>(`#${id}`)
  if (heading) {
    heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
    closeMobileDrawers(rt)
  }
}

export function onEditorPaneClick(ev: Event): void {
  const rt = activeWiki
  const pane = (ev.currentTarget as HTMLElement | null)?.dataset
    .editorPane as 'source' | 'split' | 'preview' | undefined
  if (!rt || !pane) {
    return
  }
  rt.editorPane = pane
  const grid = el(rt, 'wk-ed-grid')
  if (grid) {
    grid.dataset.pane = rt.editorPane
  }
  for (const b of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-editor-pane]'
  )) {
    b.setAttribute(
      'aria-pressed',
      b.dataset.editorPane === rt.editorPane ? 'true' : 'false'
    )
  }
}

export function onMdWrapClick(ev: Event): void {
  const rt = activeWiki
  const tok = (ev.currentTarget as HTMLElement | null)?.dataset.mdWrap
  if (!rt || !tok) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, tok, tok, 'text')
  }
}

export function onMdLineClick(ev: Event): void {
  const rt = activeWiki
  const line = (ev.currentTarget as HTMLElement | null)?.dataset.mdLine
  if (!rt || !line) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, `\n${line}`, '', 'Heading')
  }
}

export function onMdInsertClick(ev: Event): void {
  const rt = activeWiki
  const kind = (ev.currentTarget as HTMLElement | null)?.dataset
    .mdInsert
  if (!rt || !kind) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (!bodyIn) {
    return
  }
  if (kind === 'callout') {
    insertAtSelection(
      bodyIn,
      '\n> [!NOTE]\n> ',
      '\n',
      'Callout text'
    )
  } else if (kind === 'check') {
    insertAtSelection(bodyIn, '\n- [ ] ', '\n', 'Action item')
  } else if (kind === 'table') {
    insertAtSelection(
      bodyIn,
      '\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n'
    )
  }
}

export function onInsertLinkClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, '[[', '', '')
    updateSuggest(rt)
  }
}

export function onDiffModeClick(ev: Event): void {
  const rt = activeWiki
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset
    .diffMode as 'unified' | 'side' | undefined
  if (!rt || !mode) {
    return
  }
  rt.diffMode = mode
  renderDiff(rt)
}

export function onGraphScopeClick(ev: Event): void {
  const rt = activeWiki
  const scope = (ev.currentTarget as HTMLElement | null)?.dataset
    .graphScope as 'global' | 'local' | undefined
  if (!rt || !scope) {
    return
  }
  rt.graphScope = scope
  renderGraph(rt)
}

export function onOpenNewPageClick(): void {
  if (activeWiki) {
    openNewPageModal(activeWiki)
  }
}

export function onCloseNewClick(): void {
  if (activeWiki) {
    closeNewPageModal(activeWiki)
  }
}

export function onCloseCommitClick(): void {
  if (activeWiki) {
    closeCommitModal(activeWiki)
  }
}

export function onExportVaultClick(): void {
  if (activeWiki) {
    exportVaultJson(activeWiki)
  }
}

export function onCopyLinkClick(): void {
  if (!activeWiki) {
    return
  }
  void navigator.clipboard
    ?.writeText(window.location.href)
    .catch(() => undefined)
  showToast(activeWiki, 'Link copied to clipboard')
}

export function onPinClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.pinned = !page.pinned
    saveState(rt)
    renderTopbar(rt)
    showToast(
      rt,
      page.pinned
        ? 'Pinned to Overview'
        : 'Removed from pinned guides'
    )
  }
}

export function onFontToggleClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.state.readerFont =
    rt.state.readerFont === 'serif' ? 'sans' : 'serif'
  saveState(rt)
  rt.root.dataset.readerFont = rt.state.readerFont
  renderTopbar(rt)
  showToast(
    rt,
    rt.state.readerFont === 'serif'
      ? 'Serif reading font enabled'
      : 'Sans-serif reading font enabled'
  )
}

export function onExportMdClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    downloadFile(
      `${slugify(page.title)}.md`,
      `# ${page.title}\n\n${page.body}\n`,
      'text/markdown'
    )
    showToast(rt, 'Markdown downloaded')
  }
}

export function onVerifyClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.status = 'verified'
    page.updatedAt = todayIso()
    saveState(rt)
    syncView(rt, true)
    showToast(rt, 'Marked verified today')
  }
}

export function onDuplicateClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page) {
    return
  }
  const baseId = slugify(`${page.title} copy`)
  let id = baseId
  let n = 2
  while (rt.state.pages.some((p) => p.id === id)) {
    id = `${baseId}-${n}`
    n += 1
  }
  const copy: WikiPage = {
    ...page,
    id,
    title: `${page.title} (Copy)`,
    status: 'draft',
    pinned: false,
    updatedAt: todayIso(),
    isCustom: true,
    revisions: [
      {
        id: 'r1',
        date: todayIso(),
        authorId: rt.currentUserId,
        note: `Duplicated from "${page.title}"`,
        body: page.body
      }
    ]
  }
  rt.state.pages.push(copy)
  saveState(rt)
  openPage(rt, copy.id, 'edit')
  showToast(rt, 'Page duplicated')
}

export function onPrintClick(): void {
  window.print()
}

export function onDeleteClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page || rt.state.pages.length <= 1) {
    return
  }
  if (rt.confirmDeleteId !== page.id) {
    rt.confirmDeleteId = page.id
    if (rt.confirmDeleteTimer !== null) {
      window.clearTimeout(rt.confirmDeleteTimer)
    }
    rt.confirmDeleteTimer = window.setTimeout(() => {
      rt.confirmDeleteId = null
      renderAside(rt)
    }, 3500)
    renderAside(rt)
    return
  }
  rt.state.pages = rt.state.pages.filter((p) => p.id !== page.id)
  rt.confirmDeleteId = null
  saveState(rt)
  openHome(rt)
  showToast(rt, `Deleted "${page.title}"`)
}

export function onResetVaultClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  if (!rt.confirmReset) {
    rt.confirmReset = true
    if (rt.confirmResetTimer !== null) {
      window.clearTimeout(rt.confirmResetTimer)
    }
    rt.confirmResetTimer = window.setTimeout(() => {
      rt.confirmReset = false
      renderAside(rt)
    }, 3500)
    renderAside(rt)
    return
  }
  rt.confirmReset = false
  rt.state = {
    pages: clonePages(rt.seedPages),
    collapsedFolders: [],
    readerFont: 'sans'
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // WHY: Storage may be blocked in restricted browsing contexts.
  }
  openHome(rt)
  showToast(rt, 'Local edits reset to defaults')
}

export function onEditorRevertClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (page && titleIn && bodyIn) {
    titleIn.value = rt.editorBaselineTitle
    bodyIn.value = rt.editorBaselineBody
    page.title = rt.editorBaselineTitle
    page.body = rt.editorBaselineBody
    rt.editorDirty = false
    saveState(rt)
    updateEditorPreview(rt)
    renderSidebar(rt)
    renderTopbar(rt)
    const stateEl = el(rt, 'wk-ed-state')
    if (stateEl) {
      stateEl.textContent = 'Reverted'
    }
    showToast(rt, 'Reverted unsaved changes')
  }
}

export function onEditorSaveRevClick(): void {
  if (activeWiki) {
    openCommitModal(activeWiki)
  }
}

export function onDiffRestoreClick(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page || !rt.diffFromId) {
    return
  }
  const restoredBody = getRevisionBody(page, rt.diffFromId)
  const lastRev = page.revisions[page.revisions.length - 1]
  if (lastRev && !lastRev.body) {
    lastRev.body = page.body
  }
  const nextNum = page.revisions.length + 1
  page.body = restoredBody
  page.updatedAt = todayIso()
  page.revisions.push({
    id: `r${nextNum}`,
    date: todayIso(),
    authorId: rt.currentUserId,
    note: `Restored from ${rt.diffFromId}`,
    body: restoredBody
  })
  rt.diffToId = `r${nextNum}`
  saveState(rt)
  syncView(rt, true)
  showToast(rt, `Restored snapshot ${rt.diffFromId}`)
}

export function onNewModalBackdropClick(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closeNewPageModal(activeWiki)
  }
}

export function onCommitModalBackdropClick(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closeCommitModal(activeWiki)
  }
}

export function onPaletteBackdropClick(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closePalette(activeWiki)
  }
}

export function onTreeSearchInput(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.treeQuery = (ev.currentTarget as HTMLInputElement).value
  renderSidebar(rt)
}

export function onEditorTitleInput(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  updateEditorPreview(rt)
  scheduleEditorAutosave(rt)
}

export function onEditorBodyInput(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  updateEditorPreview(rt)
  scheduleEditorAutosave(rt)
  updateSuggest(rt)
}

export function onPaletteInput(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.paletteIndex = 0
  renderPaletteList(rt, (ev.currentTarget as HTMLInputElement).value)
}

export function onDiffFromChange(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.diffFromId = (ev.currentTarget as HTMLSelectElement).value
  renderDiff(rt)
}

export function onDiffToChange(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.diffToId = (ev.currentTarget as HTMLSelectElement).value
  renderDiff(rt)
}

export function onNewFormSubmit(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  ev.preventDefault()
  const titleIn = el<HTMLInputElement>(rt, 'wk-np-title')
  const folderSel = el<HTMLSelectElement>(rt, 'wk-np-folder')
  const statusSel = el<HTMLSelectElement>(rt, 'wk-np-status')
  const tplSel = el<HTMLSelectElement>(rt, 'wk-np-template')
  const title = titleIn?.value.trim() ?? ''
  if (!title) {
    titleIn?.focus()
    return
  }
  const tplId = (tplSel?.value ?? 'blank') as WikiTemplateId
  const template = PAGE_TEMPLATES[tplId] ?? PAGE_TEMPLATES.blank
  const baseId = slugify(title)
  let id = baseId
  let n = 2
  while (rt.state.pages.some((p) => p.id === id)) {
    id = `${baseId}-${n}`
    n += 1
  }
  const newPage: WikiPage = {
    id,
    title,
    folder: folderSel?.value ?? rt.folders[0] ?? 'Start Here',
    authorId: rt.currentUserId,
    status: (statusSel?.value ?? 'draft') as WikiStatus,
    pinned: false,
    banner: '',
    updatedAt: todayIso(),
    isCustom: true,
    body: template.body,
    revisions: [
      {
        id: 'r1',
        date: todayIso(),
        authorId: rt.currentUserId,
        note: `Created from ${template.label}`,
        body: template.body
      }
    ]
  }
  rt.state.pages.push(newPage)
  saveState(rt)
  closeNewPageModal(rt)
  openPage(rt, newPage.id, 'edit')
  showToast(rt, `Created "${title}"`)
}

export function onCommitFormSubmit(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  ev.preventDefault()
  const page = getActivePage(rt)
  const noteIn = el<HTMLInputElement>(rt, 'wk-cm-note')
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const note = noteIn?.value.trim() ?? ''
  if (!page || !note) {
    noteIn?.focus()
    return
  }
  if (rt.autosaveTimer !== null) {
    window.clearTimeout(rt.autosaveTimer)
    rt.autosaveTimer = null
  }
  const nextTitle = titleIn?.value.trim() || page.title
  const nextBody = bodyIn?.value ?? page.body
  const lastRev = page.revisions[page.revisions.length - 1]
  if (lastRev && !lastRev.body) {
    lastRev.body = rt.editorBaselineBody
  }
  const nextRevId = `r${page.revisions.length + 1}`
  page.title = nextTitle
  page.body = nextBody
  page.updatedAt = todayIso()
  page.revisions.push({
    id: nextRevId,
    date: todayIso(),
    authorId: rt.currentUserId,
    note,
    body: nextBody
  })
  rt.editorBaselineTitle = nextTitle
  rt.editorBaselineBody = nextBody
  rt.editorDirty = false
  rt.diffFromId = lastRev?.id ?? nextRevId
  rt.diffToId = nextRevId
  saveState(rt)
  closeCommitModal(rt)
  renderSidebar(rt)
  renderTopbar(rt)
  renderAside(rt)
  const stateEl = el(rt, 'wk-ed-state')
  if (stateEl) {
    stateEl.textContent = `Saved ${nextRevId}`
  }
  showToast(rt, `Saved revision ${nextRevId}`)
}

export function onReadScroll(): void {
  const rt = activeWiki
  if (!rt || rt.scrollRaf !== null) {
    return
  }
  rt.scrollRaf = window.requestAnimationFrame(() => {
    rt.scrollRaf = null
    updateScrollSpy(rt)
  })
}

function onToggleTaskChange(ev: Event): void {
  const rt = activeWiki
  const target = ev.currentTarget as HTMLInputElement | null
  if (!rt || !target) {
    return
  }
  const page = getActivePage(rt)
  if (!page) {
    return
  }
  const idx = Number(target.dataset.toggleTask ?? -1)
  if (idx < 0) {
    return
  }
  page.body = toggleTaskInMarkdown(page.body, idx)
  page.updatedAt = todayIso()
  saveState(rt)
  renderReader(rt)
  renderAside(rt)
}

function onMetaFolderChange(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.folder = (ev.currentTarget as HTMLSelectElement).value
    page.updatedAt = todayIso()
    saveState(rt)
    renderSidebar(rt)
    renderTopbar(rt)
    showToast(rt, `Moved to ${page.folder}`)
  }
}

function onMetaStatusChange(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.status = (ev.currentTarget as HTMLSelectElement)
      .value as WikiStatus
    page.updatedAt = todayIso()
    saveState(rt)
    syncView(rt, true)
    showToast(rt, `Status set to ${STATUS_LABELS[page.status]}`)
  }
}

function onPalPickClick(ev: Event): void {
  const rt = activeWiki
  const idx = (ev.currentTarget as HTMLElement | null)?.dataset.palPick
  if (rt && idx !== undefined) {
    runPaletteEntry(rt, Number(idx))
  }
}

function onSuggestPickClick(ev: Event): void {
  const rt = activeWiki
  const idx = (ev.currentTarget as HTMLElement | null)?.dataset
    .suggestPick
  if (rt && idx !== undefined) {
    pickSuggest(rt, Number(idx))
  }
}

function wireWikiDynamic(container: ParentNode): void {
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-open-page]'
  )) {
    node.onclick = onOpenPageClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-toggle-folder]'
  )) {
    node.onclick = onToggleFolderClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-filter-status]'
  )) {
    node.onclick = onFilterStatusClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-clear-home-filter]'
  )) {
    node.onclick = onClearHomeFilterClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-quick-verify]'
  )) {
    node.onclick = onQuickVerifyClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-set-view]'
  )) {
    node.onclick = onSetViewClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-create-missing]'
  )) {
    node.onclick = onCreateMissingClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-link-mention]'
  )) {
    node.onclick = onLinkMentionClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-copy-code]'
  )) {
    node.onclick = onCopyCodeClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-jump-heading]'
  )) {
    node.onclick = onJumpHeadingClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-pal-pick]'
  )) {
    node.onclick = onPalPickClick
  }
  for (const node of container.querySelectorAll<HTMLElement>(
    '[data-suggest-pick]'
  )) {
    node.onclick = onSuggestPickClick
  }
  for (const node of container.querySelectorAll<HTMLInputElement>(
    'input[data-toggle-task]'
  )) {
    node.onchange = onToggleTaskChange
  }
  const folderSel = container.querySelector<HTMLSelectElement>(
    '#wk-meta-folder'
  )
  if (folderSel) {
    folderSel.onchange = onMetaFolderChange
  }
  const statusSel = container.querySelector<HTMLSelectElement>(
    '#wk-meta-status'
  )
  if (statusSel) {
    statusSel.onchange = onMetaStatusChange
  }
}

function bindGlobalSideEffects(rt: WikiRuntime): void {
  const { signal } = rt

  window.addEventListener(
    'keydown',
    (ev) => {
      if (
        (ev.metaKey || ev.ctrlKey) &&
        ev.key.toLowerCase() === 'k'
      ) {
        ev.preventDefault()
        const pal = el(rt, 'wk-palette')
        if (pal && !pal.hidden) {
          closePalette(rt)
        } else {
          openPalette(rt)
        }
        return
      }

      const pal = el(rt, 'wk-palette')
      if (pal && !pal.hidden) {
        if (ev.key === 'Escape') {
          ev.preventDefault()
          closePalette(rt)
        } else if (ev.key === 'ArrowDown') {
          ev.preventDefault()
          if (rt.paletteEntries.length > 0) {
            rt.paletteIndex =
              (rt.paletteIndex + 1) % rt.paletteEntries.length
            const input = el<HTMLInputElement>(rt, 'wk-pal-input')
            renderPaletteList(rt, input?.value ?? '')
          }
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault()
          if (rt.paletteEntries.length > 0) {
            rt.paletteIndex =
              (rt.paletteIndex - 1 + rt.paletteEntries.length) %
              rt.paletteEntries.length
            const input = el<HTMLInputElement>(rt, 'wk-pal-input')
            renderPaletteList(rt, input?.value ?? '')
          }
        } else if (ev.key === 'Enter') {
          ev.preventDefault()
          runPaletteEntry(rt, rt.paletteIndex)
        }
        return
      }

      const suggestBox = el(rt, 'wk-suggest')
      if (
        suggestBox &&
        !suggestBox.hidden &&
        document.activeElement?.id === 'wk-ed-body'
      ) {
        if (ev.key === 'Escape') {
          ev.preventDefault()
          hideSuggest(rt)
        } else if (ev.key === 'ArrowDown') {
          ev.preventDefault()
          rt.suggestIndex =
            (rt.suggestIndex + 1) % rt.suggestItems.length
          updateSuggest(rt)
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault()
          rt.suggestIndex =
            (rt.suggestIndex - 1 + rt.suggestItems.length) %
            rt.suggestItems.length
          updateSuggest(rt)
        } else if (ev.key === 'Enter' || ev.key === 'Tab') {
          ev.preventDefault()
          pickSuggest(rt, rt.suggestIndex)
        }
        return
      }

      if (ev.key === 'Escape') {
        const newModal = el(rt, 'wk-new-modal')
        const commitModal = el(rt, 'wk-commit-modal')
        if (newModal && !newModal.hidden) {
          closeNewPageModal(rt)
        } else if (commitModal && !commitModal.hidden) {
          closeCommitModal(rt)
        }
      }
    },
    { signal }
  )

  window.addEventListener(
    'popstate',
    () => {
      const params = new URLSearchParams(window.location.search)
      const pageParam = params.get('page')
      const modeParam = params.get('mode') as WikiViewMode | null
      if (
        pageParam &&
        rt.state.pages.some((p) => p.id === pageParam)
      ) {
        rt.activePageId = pageParam
        rt.view =
          modeParam &&
          ['read', 'edit', 'diff', 'graph'].includes(modeParam)
            ? modeParam
            : 'read'
      } else if (modeParam === 'graph') {
        rt.activePageId = null
        rt.view = 'graph'
        rt.graphScope = 'global'
      } else {
        rt.activePageId = null
        rt.view = 'home'
      }
      syncView(rt, true)
    },
    { signal }
  )
}

function mountWiki(): void {
  const root = document.getElementById('wiki')
  if (!root) {
    return
  }

  activeController?.abort()
  const controller = new AbortController()
  activeController = controller

  const payload = loadPayload(root)
  if (!payload) {
    return
  }

  const state = loadState(payload.pages)
  const params = new URLSearchParams(window.location.search)
  const pageParam = params.get('page')
  const modeParam = params.get('mode') as WikiViewMode | null

  let initialView: WikiViewMode = 'home'
  let initialPageId: string | null = null
  if (pageParam && state.pages.some((p) => p.id === pageParam)) {
    initialPageId = pageParam
    initialView =
      modeParam &&
      ['read', 'edit', 'diff', 'graph'].includes(modeParam)
        ? modeParam
        : 'read'
  } else if (modeParam === 'graph') {
    initialView = 'graph'
  }

  const rt: WikiRuntime = {
    root,
    currentUserId: payload.currentUserId,
    folders: payload.folders,
    members: payload.members,
    seedPages: clonePages(payload.pages),
    state,
    view: initialView,
    activePageId: initialPageId,
    asideTab: 'outline',
    homeStatusFilter: null,
    treeQuery: '',
    editorPane: 'split',
    editorBaselineTitle: '',
    editorBaselineBody: '',
    editorDirty: false,
    autosaveTimer: null,
    diffFromId: null,
    diffToId: null,
    diffMode: 'unified',
    graphScope: 'global',
    suggestItems: [],
    suggestIndex: 0,
    suggestStart: -1,
    paletteEntries: [],
    paletteIndex: 0,
    confirmDeleteId: null,
    confirmDeleteTimer: null,
    confirmReset: false,
    confirmResetTimer: null,
    toastTimer: null,
    scrollRaf: null,
    signal: controller.signal
  }

  activeWiki = rt

  controller.signal.addEventListener('abort', () => {
    if (rt.toastTimer !== null) {
      window.clearTimeout(rt.toastTimer)
    }
    if (rt.autosaveTimer !== null) {
      window.clearTimeout(rt.autosaveTimer)
    }
    if (rt.confirmDeleteTimer !== null) {
      window.clearTimeout(rt.confirmDeleteTimer)
    }
    if (rt.confirmResetTimer !== null) {
      window.clearTimeout(rt.confirmResetTimer)
    }
    if (rt.scrollRaf !== null) {
      window.cancelAnimationFrame(rt.scrollRaf)
    }
  })

  syncView(rt, true)
  bindGlobalSideEffects(rt)
}

mountWiki()

if (!navBound) {
  navBound = true
  // WHY: Re-mount when navigating between SPA views inside the Bun framework shell.
  const nav = (window as unknown as { navigation?: EventTarget })
    .navigation
  nav?.addEventListener('navigatesuccess', () => {
    if (document.getElementById('wiki')) mountWiki()
  })
}
