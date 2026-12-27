import * as overlaysCss from './Overlays/style.css'
import * as historyCss from './History/style.css'
import * as documentCss from './Document/style.css'
import * as asideCss from './Aside/style.css'
import * as editorCss from './Editor/style.css'
import * as graphCss from './Graph/style.css'
import * as homeCss from './Home/style.css'
import * as sidebarCss from './Sidebar/style.css'
import * as css from './style.css'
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
  routeMode: boolean
  signal: AbortSignal
}

type WikiRoot = HTMLElement & { __wikiRt?: WikiRuntime }

function getWikiRt(): WikiRuntime | null {
  return (document.getElementById('wiki') as WikiRoot | null)?.__wikiRt ?? null
}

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
  const win = rt.root.querySelector('#window')
  if (win) {
    win.removeAttribute('data-drawer')
  }
}

function navigateWiki(href: string, replace = false): void {
  const nav = (
    window as unknown as {
      navigation?: {
        navigate?: (url: string, opts?: { history?: 'replace' | 'auto' }) => void
      }
    }
  ).navigation
  if (nav?.navigate) {
    nav.navigate(href, replace ? { history: 'replace' } : undefined)
  } else if (replace) {
    window.location.replace(href)
  } else {
    window.location.href = href
  }
}

function buildWikiPath(rt: WikiRuntime): string {
  if (rt.view === 'graph' && !rt.activePageId) {
    return '/wiki/graph'
  }
  if (rt.view === 'graph' && rt.activePageId) {
    return `/wiki/graph?focus=${encodeURIComponent(rt.activePageId)}`
  }
  if (rt.activePageId && rt.view === 'edit') {
    return `/wiki/page/${encodeURIComponent(rt.activePageId)}/edit`
  }
  if (rt.activePageId && rt.view === 'diff') {
    return `/wiki/page/${encodeURIComponent(rt.activePageId)}/history`
  }
  if (rt.activePageId) {
    return `/wiki/page/${encodeURIComponent(rt.activePageId)}`
  }
  if (rt.homeStatusFilter) {
    return `/wiki?status=${encodeURIComponent(rt.homeStatusFilter)}`
  }
  return '/wiki'
}

function isServerWikiPage(rt: WikiRuntime, pageId: string | null): boolean {
  return Boolean(pageId && rt.seedPages.some((p) => p.id === pageId))
}

function syncUrl(rt: WikiRuntime, replace = false): void {
  if (rt.activePageId && !isServerWikiPage(rt, rt.activePageId)) {
    return
  }
  const nextPath = buildWikiPath(rt)
  if (nextPath !== `${window.location.pathname}${window.location.search}`) {
    navigateWiki(nextPath, replace)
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

  const homeBtn = rt.root.querySelector<HTMLElement>(
    `.${sidebarCss.sideTopLinks} [data-open-home]`
  )
  const graphBtn = rt.root.querySelector<HTMLElement>(
    `.${sidebarCss.sideTopLinks} [data-set-view="graph"]`
  )
  if (homeBtn) {
    const active = rt.view === 'home'
    homeBtn.dataset.active = active ? 'true' : 'false'
    if (active) homeBtn.setAttribute('aria-current', 'page')
    else homeBtn.removeAttribute('aria-current')
  }
  if (graphBtn) {
    const active = rt.view === 'graph'
    graphBtn.dataset.active = active ? 'true' : 'false'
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
            ? `<span class='${css.flag}' data-status='${esc(page.status)}' title='${esc(STATUS_LABELS[page.status])}'></span>`
            : ''
        return `<a href='/wiki/page/${encodeURIComponent(page.id)}' class='${sidebarCss.pageRow}' data-active='${isActive ? 'true' : 'false'}' data-open-page='${esc(page.id)}'${isActive ? " aria-current='page'" : ''}><svg class='${sidebarCss.pageIc}' width='14' height='14' fill='currentColor' aria-hidden='true'><use href='#ph-file-text'></use></svg><span class='${sidebarCss.pageName}'>${esc(page.title)}</span>${flag}</a>`
      })
      .join('')

    parts.push(
      `<div class='${sidebarCss.folder}' data-folder='${esc(folder)}' data-collapsed='${collapsed ? 'true' : 'false'}'>` +
        `<button type='button' class='${sidebarCss.folderBtn}' data-toggle-folder='${esc(folder)}' aria-expanded='${collapsed ? 'false' : 'true'}'>` +
        `<svg class='${sidebarCss.caret}' width='12' height='12' fill='currentColor' aria-hidden='true'><use href='#ph-caret-down'></use></svg>` +
        `<span>${esc(folder)}</span><small>${pages.length}</small></button>` +
        `<div class='${sidebarCss.folderItems}'>${rowsHtml}</div></div>`
    )
  }

  treeEl.innerHTML =
    parts.length > 0
      ? parts.join('')
      : `<p class='${asideCss.emptyNote}' style='padding:8px'>No matching pages.</p>`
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
      `<span class='${homeCss.verified}'><strong>${health.verified}</strong> verified</span>` +
      `<span aria-hidden='true'>·</span>` +
      `<a href='/wiki?status=stale' class='${homeCss.healthBtn}' data-status='stale' data-filter-status='stale'><strong>${health.stale}</strong> needs review</a>` +
      `<span aria-hidden='true'>·</span>` +
      `<a href='/wiki?status=draft' class='${homeCss.healthBtn}' data-status='draft' data-filter-status='draft'><strong>${health.draft}</strong> draft</a>` +
      `<span aria-hidden='true'>·</span>` +
      `<a href='/wiki/graph' class='${homeCss.healthBtn}' data-set-view='graph'><strong>${health.orphans}</strong> unlinked</a>`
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
                `<div class='${homeCss.reviewRow}'>` +
                `<a href='/wiki/page/${encodeURIComponent(p.id)}' class='${homeCss.reviewTitle}' data-open-page='${esc(p.id)}'>${esc(p.title)}</a>` +
                `<span class='${homeCss.reviewMeta}'>${esc(p.folder)} · ${esc(author.name)} · Updated ${esc(formatShortDate(p.updatedAt))}</span>` +
                (p.status !== 'verified'
                  ? `<button type='button' class='${homeCss.textAction}' data-quick-verify='${esc(p.id)}'>Mark verified</button>`
                  : '') +
                `</div>`
              )
            })
            .join('')
        : `<p class='${asideCss.emptyNote}'>No ${esc(label.toLowerCase())} pages right now.</p>`

    contentEl.innerHTML =
      `<section class='${homeCss.reviewBox}' aria-label='${esc(label)} pages'>` +
      `<div class='${homeCss.reviewHead}'>` +
      `<svg class='icon' width='16' height='16' fill='currentColor' aria-hidden='true'><use href='#ph-magnifying-glass'></use></svg>` +
      `<strong>${esc(label)} (${filtered.length})</strong>` +
      `<span class='${css.grow}'></span>` +
      `<a href='/wiki' class='${homeCss.textAction}' data-clear-home-filter=''>Show all</a>` +
      `</div>` +
      `<div class='${homeCss.reviewList}'>${rows}</div>` +
      `</section>`
    return
  }

  const stalePages = rt.state.pages.filter(
    (p) => p.status === 'stale'
  )
  const pinnedPages = rt.state.pages.filter((p) => p.pinned)
  const folders = getAllFolders(rt)

  const staleHtml =
    stalePages.length > 0
      ? `<section class='${homeCss.reviewBox}' aria-label='Docs needing review'>` +
        `<div class='${homeCss.reviewHead}'>` +
        `<svg class='icon' width='16' height='16' fill='currentColor' aria-hidden='true'><use href='#ph-warning-circle'></use></svg>` +
        `<strong>Needs review</strong>` +
        `<span>Check accuracy or update before sharing</span></div>` +
        `<div class='${homeCss.reviewList}'>` +
        stalePages
          .map(
            (p) =>
              `<div class='${homeCss.reviewRow}'>` +
              `<a href='/wiki/page/${encodeURIComponent(p.id)}' class='${homeCss.reviewTitle}' data-open-page='${esc(p.id)}'>${esc(p.title)}</a>` +
              `<span class='${homeCss.reviewMeta}'>${esc(p.folder)} · Updated ${esc(formatShortDate(p.updatedAt))}</span>` +
              `<button type='button' class='${homeCss.textAction}' data-quick-verify='${esc(p.id)}'>Mark verified</button>` +
              `</div>`
          )
          .join('') +
        `</div></section>`
      : ''

  const pinnedHtml =
    pinnedPages.length > 0
      ? `<section class='${homeCss.homeSec}'>` +
        `<h2 class='${homeCss.homeSecTitle}'>Pinned guides</h2>` +
        `<div class='${homeCss.pinGrid}'>` +
        pinnedPages
          .map(
            (p) =>
              `<a href='/wiki/page/${encodeURIComponent(p.id)}' class='${homeCss.pinCard}' data-open-page='${esc(p.id)}'>` +
              `<span class='${homeCss.pinSpace}'>${esc(p.folder)}</span>` +
              `<strong>${esc(p.title)}</strong>` +
              `<p>${esc(extractExcerpt(p.body, 110))}</p>` +
              `<span class='${homeCss.pinMeta}'>${esc(STATUS_LABELS[p.status])} · ${esc(formatShortDate(p.updatedAt))}</span>` +
              `</a>`
          )
          .join('') +
        `</div></section>`
      : ''

  const spacesHtml =
    `<section class='${homeCss.homeSec}'>` +
    `<h2 class='${homeCss.homeSecTitle}'>Spaces</h2>` +
    `<div class='${homeCss.spacesGrid}'>` +
    folders
      .map((folder) => {
        const docs = rt.state.pages.filter((p) => p.folder === folder)
        if (docs.length === 0) return ''
        return (
          `<div class='${homeCss.spaceCol}'>` +
          `<h3>${esc(folder)} <small>${docs.length}</small></h3>` +
          `<ul>` +
          docs
            .map(
              (p) =>
                `<li><a href='/wiki/page/${encodeURIComponent(p.id)}' class='${homeCss.spaceLink}' data-open-page='${esc(p.id)}'>` +
                `<span>${esc(p.title)}</span>` +
                `<small class='${css.statusTxt}' data-status='${esc(p.status)}'>${esc(p.status === 'verified' ? formatShortDate(p.updatedAt) : STATUS_LABELS[p.status])}</small>` +
                `</a></li>`
            )
            .join('') +
          `</ul></div>`
        )
      })
      .join('') +
    `</div></section>`

  contentEl.innerHTML = `${staleHtml}${pinnedHtml}${spacesHtml}`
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
          `<a href='/wiki/page/${encodeURIComponent(p.id)}' class='${asideCss.recentRow}' data-open-page='${esc(p.id)}'>` +
          `<strong>${esc(p.title)}</strong>` +
          `<span>${esc(author.name)} · ${esc(formatShortDate(p.updatedAt))}</span>` +
          `</a>`
        )
      })
      .join('')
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
                `<a href='#sec-${esc(h.id)}' class='${asideCss.tocBtn}' data-level='${h.level}' data-jump-heading='sec-${esc(h.id)}'>${esc(h.text)}</a>`
            )
            .join('')
        : `<p class='${asideCss.emptyNote}'>No section headings yet.</p>`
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
      `<div class='${asideCss.infoGrid}'>` +
      `<div class='${asideCss.infoRow}'><span>Owner</span><strong>${esc(author.name)}</strong></div>` +
      `<div class='${asideCss.infoRow}'><span>Updated</span><strong>${esc(formatShortDate(page.updatedAt))}</strong></div>` +
      `<div class='${asideCss.infoRow}'><span>Revisions</span><strong>${page.revisions.length}</strong></div>` +
      `<div class='${asideCss.infoRow}'><span>Length</span><strong>${countWords(page.body)} words · ${estimateReadMin(page.body)} min</strong></div>` +
      `<div class='${asideCss.infoRow}'><span>Space</span><select class='${asideCss.infoSelect}' id='wk-meta-folder' aria-label='Page space'>${folderOptions}</select></div>` +
      `<div class='${asideCss.infoRow}'><span>Status</span><select class='${asideCss.infoSelect}' id='wk-meta-status' aria-label='Page status'>` +
      `<option value='verified'${page.status === 'verified' ? ' selected' : ''}>Verified</option>` +
      `<option value='stale'${page.status === 'stale' ? ' selected' : ''}>Needs review</option>` +
      `<option value='draft'${page.status === 'draft' ? ' selected' : ''}>Draft</option>` +
      `</select></div>` +
      `</div>`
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
      `<section class='${asideCss.asideSec}'>` +
      `<h3 class='${asideCss.asideLabel}'>Incoming backlinks (${backlinks.length})</h3>` +
      (backlinks.length > 0
        ? `<div class='${asideCss.asideList}'>` +
          backlinks
            .map(
              (bl) =>
                `<a href='/wiki/page/${encodeURIComponent(bl.pageId)}' class='${asideCss.linkItem}' data-open-page='${esc(bl.pageId)}'>` +
                `<div class='${asideCss.linkItemHead}'><strong>${esc(bl.title)}</strong></div>` +
                `<p>${esc(bl.snippet)}</p></a>`
            )
            .join('') +
          `</div>`
        : `<p class='${asideCss.emptyNote}'>No other pages link here yet.</p>`) +
      `</section>`

    const outgoingHtml =
      `<section class='${asideCss.asideSec}'>` +
      `<h3 class='${asideCss.asideLabel}'>Outgoing links (${outgoingLabels.length})</h3>` +
      (outgoingLabels.length > 0
        ? `<div class='${asideCss.asideList}'>` +
          outgoingLabels
            .map((label) => {
              const target = resolvePageByTitle(label, rt.state.pages)
              if (target) {
                return (
                  `<a href='/wiki/page/${encodeURIComponent(target.id)}' class='${asideCss.linkItem}' data-open-page='${esc(target.id)}'>` +
                  `<strong>${esc(target.title)}</strong>` +
                  `<p>${esc(target.folder)} · ${esc(STATUS_LABELS[target.status])}</p>` +
                  `</a>`
                )
              }
              return (
                `<div class='${asideCss.linkItem}'>` +
                `<div class='${asideCss.linkItemHead}'><strong>${esc(label)}</strong>` +
                `<button type='button' class='${homeCss.textAction}' data-create-missing='${esc(label)}'>+ Create</button></div>` +
                `<p>Missing page — click Create to draft it.</p></div>`
              )
            })
            .join('') +
          `</div>`
        : `<p class='${asideCss.emptyNote}'>Add [[Page Title]] in the editor to connect docs.</p>`) +
      `</section>`

    const mentionsHtml =
      `<section class='${asideCss.asideSec}'>` +
      `<h3 class='${asideCss.asideLabel}'>Unlinked mentions (${mentions.length})</h3>` +
      (mentions.length > 0
        ? `<div class='${asideCss.asideList}'>` +
          mentions
            .map(
              (m) =>
                `<div class='${asideCss.linkItem}'>` +
                `<div class='${asideCss.linkItemHead}'>` +
                `<a href='/wiki/page/${encodeURIComponent(m.pageId)}' class='${documentCss.link}' data-open-page='${esc(m.pageId)}'>${esc(m.title)}</a>` +
                `<button type='button' class='${homeCss.textAction}' data-link-mention='${esc(m.pageId)}'>Link it</button>` +
                `</div>` +
                `<p>${esc(m.snippet)}</p></div>`
            )
            .join('') +
          `</div>`
        : `<p class='${asideCss.emptyNote}'>No plain-text mentions found.</p>`) +
      `</section>`

    asideLinks.innerHTML = `${incomingHtml}${outgoingHtml}${mentionsHtml}`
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
      ? `<div class='${documentCss.staleBanner}'>` +
        `<div><strong>Needs review</strong><span>Last updated ${esc(formatShortDate(page.updatedAt))}. Verify accuracy before sharing.</span></div>` +
        `<div class='${documentCss.staleActions}'>` +
        `<a href='/wiki/page/${encodeURIComponent(page.id)}/edit' class='${css.ghostBtn}' data-set-view='edit'>Edit</a>` +
        `<button type='button' class='${css.primaryBtn}' data-quick-verify='${esc(page.id)}'>Verify today</button>` +
        `</div></div>`
      : ''

  const bannerHtml = page.banner
    ? `<figure class='${documentCss.docBanner}'><img src='${esc(page.banner)}' alt='' /></figure>`
    : ''

  const statusText =
    page.status === 'verified'
      ? `Verified ${formatShortDate(page.updatedAt)}`
      : `${STATUS_LABELS[page.status]} · ${formatShortDate(page.updatedAt)}`

  const headerHtml =
    `<header class='${documentCss.docHeader}'>` +
    `<div class='${documentCss.docKicker}'>` +
    `<span class='${documentCss.docSpace}'>${esc(page.folder)}</span>` +
    `<span aria-hidden='true'>·</span>` +
    `<span class='${css.statusTxt}' data-status='${esc(page.status)}'>${esc(statusText)}</span>` +
    `<span aria-hidden='true'>·</span>` +
    `<span>${readMin} min read</span>` +
    `</div>` +
    `<h1 class='${editorCss.docTitle}'>${esc(page.title)}</h1>` +
    `<div class='${documentCss.docByline}'>` +
    `<img src='${esc(author.avatar)}' alt='' referrerPolicy='no-referrer' class='${asideCss.avatar}' data-size='xs' data-illus='${author.illus ? 'true' : 'false'}' />` +
    `<strong>${esc(author.name)}</strong>` +
    `<span aria-hidden='true'>·</span>` +
    `<span>${esc(author.role)}</span>` +
    `</div></header>`

  const proseHtml = `<div class='${documentCss.prose}'>${renderMarkdownHtml(page.body, rt.state.pages)}</div>`

  const backlinksHtml =
    backlinks.length > 0
      ? `<section class='${documentCss.backlinksFoot}'>` +
        `<h3>Referenced by ${backlinks.length} ${backlinks.length === 1 ? 'page' : 'pages'}</h3>` +
        `<div class='${documentCss.blGrid}'>` +
        backlinks
          .map(
            (bl) =>
              `<a href='/wiki/page/${encodeURIComponent(bl.pageId)}' class='${documentCss.blCard}' data-open-page='${esc(bl.pageId)}'>` +
              `<strong>${esc(bl.title)}</strong>` +
              `<span>${esc(bl.snippet)}</span></a>`
          )
          .join('') +
        `</div></section>`
      : ''

  const pagerHtml =
    prev || next
      ? `<nav class='${documentCss.pager}' aria-label='Adjacent pages'>` +
        (prev
          ? `<a href='/wiki/page/${encodeURIComponent(prev.id)}' class='${documentCss.pagerBtn}' data-open-page='${esc(prev.id)}'><span>← Previous</span><strong>${esc(prev.title)}</strong></a>`
          : `<span></span>`) +
        (next
          ? `<a href='/wiki/page/${encodeURIComponent(next.id)}' class='${documentCss.pagerBtn}' data-dir='next' data-open-page='${esc(next.id)}'><span>Next →</span><strong>${esc(next.title)}</strong></a>`
          : `<span></span>`) +
        `</nav>`
      : ''

  mount.innerHTML = `${staleBanner}${bannerHtml}${headerHtml}${proseHtml}${backlinksHtml}${pagerHtml}`
  updateScrollSpy(rt)
}

function updateScrollSpy(rt: WikiRuntime): void {
  if (rt.view !== 'read') return
  const scroller = el(rt, 'wk-view-read')
  const tocEl = el(rt, 'wk-toc-list')
  if (!scroller || !tocEl) return

  const headings = Array.from(
    scroller.querySelectorAll<HTMLElement>(
      `.${documentCss.prose} h2, .${documentCss.prose} h3`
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
        `<button type='button' class='${editorCss.suggestItem}' role='option' aria-selected='${i === rt.suggestIndex ? 'true' : 'false'}' data-suggest-pick='${i}'>` +
        `<strong>${esc(p.title)}</strong><small>${esc(p.folder)}</small></button>`
    )
    .join('')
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
    mount.innerHTML = `<p class='${asideCss.emptyNote}'>No revisions saved yet.</p>`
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
    `<div class='${historyCss.diffMetaRow}'>` +
    `<strong>${esc(toRev.id)}</strong> · ${esc(toAuthor.name)} on ${esc(formatShortDate(toRev.date))} — ${esc(toRev.note)}` +
    `</div>`

  if (diff.added === 0 && diff.removed === 0) {
    mount.innerHTML = `${metaHtml}<p class='${asideCss.emptyNote}'>No differences between the selected revisions. Save a new revision from the Edit view to compare changes.</p>`
    return
  }

  if (rt.diffMode === 'unified') {
    const rowsHtml = diff.rows
      .map((row) => {
        const prefix =
          row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : ' '
        return (
          `<tr class='${historyCss.diffRow}' data-kind='${row.kind}'>` +
          `<td class='${historyCss.diffNum}'>${row.a}</td>` +
          `<td class='${historyCss.diffNum}'>${row.b}</td>` +
          `<td>${prefix} ${esc(row.txt)}</td></tr>`
        )
      })
      .join('')
    mount.innerHTML = `${metaHtml}<table class='${historyCss.diffTable}'><tbody>${rowsHtml}</tbody></table>`
    return
  }

  const leftRows: string[] = []
  const rightRows: string[] = []
  for (const row of diff.rows) {
    if (row.kind === 'ctx') {
      leftRows.push(
        `<tr class='${historyCss.diffRow}'><td class='${historyCss.diffNum}'>${row.a}</td><td>${esc(row.txt)}</td></tr>`
      )
      rightRows.push(
        `<tr class='${historyCss.diffRow}'><td class='${historyCss.diffNum}'>${row.b}</td><td>${esc(row.txt)}</td></tr>`
      )
    } else if (row.kind === 'del') {
      leftRows.push(
        `<tr class='${historyCss.diffRow}' data-kind='del'><td class='${historyCss.diffNum}'>${row.a}</td><td>− ${esc(row.txt)}</td></tr>`
      )
      rightRows.push(
        `<tr class='${historyCss.diffRow}'><td class='${historyCss.diffNum}'></td><td> </td></tr>`
      )
    } else {
      leftRows.push(
        `<tr class='${historyCss.diffRow}'><td class='${historyCss.diffNum}'></td><td> </td></tr>`
      )
      rightRows.push(
        `<tr class='${historyCss.diffRow}' data-kind='add'><td class='${historyCss.diffNum}'>${row.b}</td><td>+ ${esc(row.txt)}</td></tr>`
      )
    }
  }

  mount.innerHTML =
    `${metaHtml}<div class='${historyCss.diffSide}'>` +
    `<table class='${historyCss.diffTable}'><tbody>${leftRows.join('')}</tbody></table>` +
    `<table class='${historyCss.diffTable}'><tbody>${rightRows.join('')}</tbody></table>` +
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
    line.setAttribute('class', css.gEdge)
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
    g.setAttribute('class', css.gNode)
    g.dataset.status = n.status
    if (n.orphan) g.dataset.orphan = 'true'
    if (n.id === rt.activePageId) g.dataset.focus = 'true'
    g.setAttribute('transform', `translate(${n.x}, ${n.y})`)
    g.setAttribute('role', 'button')
    g.setAttribute('tabindex', '0')
    g.setAttribute('aria-label', `Open ${n.title}`)
    g.dataset.nodeId = n.id

    const radius = Math.min(24, 11 + n.degree * 2.2)
    const circle = document.createElementNS(SVG_NS, 'circle')
    circle.setAttribute('r', String(radius))
    circle.setAttribute('class', css.gCircle)

    const shortTitle =
      n.title.length > 26
        ? `${n.title.slice(0, 24).trimEnd()}…`
        : n.title
    const text = document.createElementNS(SVG_NS, 'text')
    text.setAttribute('y', String(radius + 16))
    text.setAttribute('class', css.gLabel)
    text.textContent = shortTitle

    g.append(circle, text)
    nodeGroup.append(g)
    nodeEls.push(g)
  }
  svg.append(nodeGroup)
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
  closeMobileDrawers(rt)
  navigateWiki('/wiki')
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
  const nextView = mode === 'home' ? 'read' : mode
  closeMobileDrawers(rt)
  if (isServerWikiPage(rt, pageId)) {
    const suffix =
      nextView === 'edit'
        ? '/edit'
        : nextView === 'diff'
          ? '/history'
          : ''
    const nextPath =
      nextView === 'graph'
        ? `/wiki/graph?focus=${encodeURIComponent(pageId)}`
        : `/wiki/page/${encodeURIComponent(pageId)}${suffix}`
    navigateWiki(nextPath)
    return
  }
  rt.activePageId = pageId
  rt.view = nextView
  rt.diffFromId = null
  rt.diffToId = null
  rt.confirmDeleteId = null
  syncView(rt, true)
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
        closeMobileDrawers(rt)
        navigateWiki('/wiki/graph')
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
    listEl.innerHTML = `<p class='${asideCss.emptyNote}' style='padding:14px'>No matching pages or commands.</p>`
    return
  }

  listEl.innerHTML = rt.paletteEntries
    .map(
      (entry, idx) =>
        `<button type='button' class='${overlaysCss.palItem}' aria-selected='${idx === rt.paletteIndex ? 'true' : 'false'}' data-pal-pick='${idx}'>` +
        `<div class='${overlaysCss.palItemHead}'><strong>${esc(entry.title)}</strong><small>${esc(entry.meta)}</small></div>` +
        `<span>${esc(entry.snippet)}</span></button>`
    )
    .join('')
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

export function showHome(): void {
  const rt = getWikiRt()
  if (rt) {
    openHome(rt)
  }
}

export function selectPage(ev: Event): void {
  const rt = getWikiRt()
  const id = (ev.currentTarget as HTMLElement | null)?.dataset.openPage
  if (rt && id) {
    openPage(rt, id, 'read')
  }
}

export function selectView(ev: Event): void {
  const rt = getWikiRt()
  const nextView = (ev.currentTarget as HTMLElement | null)?.dataset
    .setView as WikiViewMode | undefined
  if (!rt || !nextView) {
    return
  }
  closeMobileDrawers(rt)
  if (nextView === 'home') {
    navigateWiki('/wiki')
    return
  }
  if (nextView === 'graph') {
    const href =
      rt.activePageId && isServerWikiPage(rt, rt.activePageId)
        ? `/wiki/graph?focus=${encodeURIComponent(rt.activePageId)}`
        : '/wiki/graph'
    navigateWiki(href)
    return
  }
  if (rt.activePageId && isServerWikiPage(rt, rt.activePageId)) {
    openPage(rt, rt.activePageId, nextView)
    return
  }
  rt.view = nextView
  syncView(rt, true)
}

export function toggleFolder(ev: Event): void {
  const rt = getWikiRt()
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

export function filterByStatus(ev: Event): void {
  const rt = getWikiRt()
  const status = (ev.currentTarget as HTMLElement | null)?.dataset
    .filterStatus as WikiStatus | undefined
  if (!rt || !status) {
    return
  }
  rt.homeStatusFilter = status
  renderHome(rt)
}

export function clearHomeFilter(): void {
  const rt = getWikiRt()
  if (!rt) {
    return
  }
  rt.homeStatusFilter = null
  renderHome(rt)
}

export function quickVerify(ev: Event): void {
  const rt = getWikiRt()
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

export function syncReaderProgress(): void {
  const rt = getWikiRt()
  if (!rt || rt.scrollRaf !== null) {
    return
  }
  rt.scrollRaf = window.requestAnimationFrame(() => {
    rt.scrollRaf = null
    updateScrollSpy(rt)
  })
}

export function handleClick(ev: Event): void {
  const rt = getWikiRt()
  const target = ev.target as Element | null
  if (!rt || !target) return

  const openBtn = target.closest<HTMLElement>('[data-open-page]')
  if (openBtn?.dataset.openPage) {
    if (openBtn instanceof HTMLAnchorElement) {
      return
    }
    openPage(rt, openBtn.dataset.openPage, 'read')
    return
  }
  const folderBtn = target.closest<HTMLElement>('[data-toggle-folder]')
  if (folderBtn?.dataset.toggleFolder) {
    const folder = folderBtn.dataset.toggleFolder
    const idx = rt.state.collapsedFolders.indexOf(folder)
    if (idx === -1) rt.state.collapsedFolders.push(folder)
    else rt.state.collapsedFolders.splice(idx, 1)
    saveState(rt)
    renderSidebar(rt)
    return
  }
  const statusBtn = target.closest<HTMLElement>('[data-filter-status]')
  if (statusBtn?.dataset.filterStatus) {
    if (statusBtn instanceof HTMLAnchorElement) {
      return
    }
    rt.homeStatusFilter = statusBtn.dataset.filterStatus as WikiStatus
    renderHome(rt)
    return
  }
  const clearFilterBtn = target.closest<HTMLElement>('[data-clear-home-filter]')
  if (clearFilterBtn) {
    if (clearFilterBtn instanceof HTMLAnchorElement) {
      return
    }
    rt.homeStatusFilter = null
    renderHome(rt)
    return
  }
  const verifyBtn = target.closest<HTMLElement>('[data-quick-verify]')
  if (verifyBtn?.dataset.quickVerify) {
    const page = rt.state.pages.find(
      (p) => p.id === verifyBtn.dataset.quickVerify
    )
    if (page) {
      page.status = 'verified'
      page.updatedAt = todayIso()
      saveState(rt)
      syncView(rt, true)
      showToast(rt, `Marked "${page.title}" verified`)
    }
    return
  }
  const viewBtn = target.closest<HTMLElement>('[data-set-view]')
  if (viewBtn?.dataset.setView) {
    if (viewBtn instanceof HTMLAnchorElement) {
      return
    }
    const nextView = viewBtn.dataset.setView as WikiViewMode
    closeMobileDrawers(rt)
    if (nextView === 'home') {
      navigateWiki('/wiki')
      return
    }
    if (nextView === 'graph') {
      const href =
        rt.activePageId && isServerWikiPage(rt, rt.activePageId)
          ? `/wiki/graph?focus=${encodeURIComponent(rt.activePageId)}`
          : '/wiki/graph'
      navigateWiki(href)
      return
    }
    if (rt.activePageId && isServerWikiPage(rt, rt.activePageId)) {
      openPage(rt, rt.activePageId, nextView)
      return
    }
    rt.view = nextView
    syncView(rt, true)
    return
  }
  const missingBtn = target.closest<HTMLElement>('[data-create-missing]')
  if (missingBtn?.dataset.createMissing) {
    openNewPageModal(rt, missingBtn.dataset.createMissing)
    return
  }
  const mentionBtn = target.closest<HTMLElement>('[data-link-mention]')
  if (mentionBtn?.dataset.linkMention) {
    const page = getActivePage(rt)
    const src = rt.state.pages.find(
      (p) => p.id === mentionBtn.dataset.linkMention
    )
    if (page && src) {
      const updated = linkFirstUnlinkedMention(src.body, page.title)
      if (updated) {
        src.body = updated
        src.updatedAt = todayIso()
        saveState(rt)
        renderAside(rt)
        if (rt.view === 'read') renderReader(rt)
        showToast(rt, `Linked from "${src.title}"`)
      }
    }
    return
  }
  const copyBtn = target.closest<HTMLElement>('[data-copy-code]')
  if (copyBtn?.dataset.copyCode) {
    const codeEl = rt.root.querySelector(`#wk-code-${copyBtn.dataset.copyCode}`)
    const text = codeEl?.textContent ?? ''
    void navigator.clipboard?.writeText(text).catch(() => undefined)
    const orig = copyBtn.textContent
    copyBtn.textContent = 'Copied'
    window.setTimeout(() => {
      copyBtn.textContent = orig ?? 'Copy'
    }, 1200)
    return
  }
  const headBtn = target.closest<HTMLElement>('[data-jump-heading]')
  if (headBtn?.dataset.jumpHeading) {
    ev.preventDefault()
    const scroller = el(rt, 'wk-view-read')
    const heading = scroller?.querySelector<HTMLElement>(
      `#${headBtn.dataset.jumpHeading}`
    )
    if (heading) {
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
      closeMobileDrawers(rt)
    }
    return
  }
  const palBtn = target.closest<HTMLElement>('[data-pal-pick]')
  if (palBtn?.dataset.palPick !== undefined) {
    runPaletteEntry(rt, Number(palBtn.dataset.palPick))
    return
  }
  const suggestBtn = target.closest<HTMLElement>('[data-suggest-pick]')
  if (suggestBtn?.dataset.suggestPick !== undefined) {
    pickSuggest(rt, Number(suggestBtn.dataset.suggestPick))
  }
}

export function handleChange(ev: Event): void {
  const rt = getWikiRt()
  const target = ev.target as HTMLInputElement | HTMLSelectElement | null
  if (!rt || !target) return
  if (
    target instanceof HTMLInputElement &&
    target.dataset.toggleTask !== undefined
  ) {
    const page = getActivePage(rt)
    const idx = Number(target.dataset.toggleTask)
    if (page && idx >= 0) {
      page.body = toggleTaskInMarkdown(page.body, idx)
      page.updatedAt = todayIso()
      saveState(rt)
      renderReader(rt)
      renderAside(rt)
    }
    return
  }
  if (target.id === 'wk-meta-folder') {
    const page = getActivePage(rt)
    if (page) {
      page.folder = target.value
      page.updatedAt = todayIso()
      saveState(rt)
      renderSidebar(rt)
      renderTopbar(rt)
      showToast(rt, `Moved to ${page.folder}`)
    }
  } else if (target.id === 'wk-meta-status') {
    const page = getActivePage(rt)
    if (page) {
      page.status = target.value as WikiStatus
      page.updatedAt = todayIso()
      saveState(rt)
      syncView(rt, true)
      showToast(rt, `Status set to ${STATUS_LABELS[page.status]}`)
    }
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

  const scheduleEditorAutosave = (): void => {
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

  const insertAtSelection = (
    textarea: HTMLTextAreaElement,
    before: string,
    after = '',
    placeholder = ''
  ): void => {
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = textarea.value.slice(start, end) || placeholder
    const replacement = `${before}${selected}${after}`
    textarea.setRangeText(replacement, start, end, 'end')
    textarea.focus()
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  document.addEventListener(
    'wiki:click',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) handleClick(orig)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:change',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) handleChange(orig)
    },
    { signal }
  )
  document.addEventListener('wiki:show-home', () => showHome(), { signal })
  document.addEventListener(
    'wiki:select-view',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) selectView(orig)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:open-page',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ pageId?: string; view?: WikiViewMode }>
      ).detail
      if (detail?.pageId) openPage(rt, detail.pageId, detail.view ?? 'read')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-aside-tab',
    (ev) => {
      const tab = (ev as CustomEvent<{ tab?: string }>).detail?.tab as
        | 'outline'
        | 'links'
        | undefined
      if (!tab) return
      rt.asideTab = tab
      renderAside(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:verify-page',
    () => {
      const page = getActivePage(rt)
      if (!page) return
      page.status = 'verified'
      page.updatedAt = todayIso()
      saveState(rt)
      syncView(rt, true)
      showToast(rt, 'Marked verified today')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:duplicate-page',
    () => {
      const page = getActivePage(rt)
      if (!page) return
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:delete-page',
    () => {
      const page = getActivePage(rt)
      if (!page || rt.state.pages.length <= 1) return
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:reset-vault',
    () => {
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-editor-pane',
    (ev) => {
      const pane = (ev as CustomEvent<{ pane?: string }>).detail?.pane as
        | 'source'
        | 'split'
        | 'preview'
        | undefined
      if (!pane) return
      rt.editorPane = pane
      const grid = el(rt, 'wk-ed-grid')
      if (grid) grid.dataset.pane = rt.editorPane
      for (const b of rt.root.querySelectorAll<HTMLButtonElement>(
        '[data-editor-pane]'
      )) {
        b.setAttribute(
          'aria-pressed',
          b.dataset.editorPane === rt.editorPane ? 'true' : 'false'
        )
      }
    },
    { signal }
  )
  document.addEventListener(
    'wiki:wrap-markdown',
    (ev) => {
      const tok = (ev as CustomEvent<{ tok?: string }>).detail?.tok
      if (!tok) return
      const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
      if (bodyIn) insertAtSelection(bodyIn, tok, tok, 'text')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:prefix-markdown-line',
    (ev) => {
      const line = (ev as CustomEvent<{ line?: string }>).detail?.line
      if (!line) return
      const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
      if (bodyIn) insertAtSelection(bodyIn, `\n${line}`, '', 'Heading')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:insert-markdown-snippet',
    (ev) => {
      const kind = (ev as CustomEvent<{ kind?: string }>).detail?.kind
      const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
      if (!kind || !bodyIn) return
      if (kind === 'callout') {
        insertAtSelection(bodyIn, '\n> [!NOTE]\n> ', '\n', 'Callout text')
      } else if (kind === 'check') {
        insertAtSelection(bodyIn, '\n- [ ] ', '\n', 'Action item')
      } else if (kind === 'table') {
        insertAtSelection(
          bodyIn,
          '\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n'
        )
      }
    },
    { signal }
  )
  document.addEventListener(
    'wiki:insert-wiki-link',
    () => {
      const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
      if (bodyIn) {
        insertAtSelection(bodyIn, '[[', '', '')
        updateSuggest(rt)
      }
    },
    { signal }
  )
  document.addEventListener(
    'wiki:revert-draft',
    () => {
      const page = getActivePage(rt)
      const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
      const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
      if (!page || !titleIn || !bodyIn) return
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
      if (stateEl) stateEl.textContent = 'Reverted'
      showToast(rt, 'Reverted unsaved changes')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:open-commit-modal',
    () => {
      const modal = el(rt, 'wk-commit-modal')
      const noteIn = el<HTMLInputElement>(rt, 'wk-cm-note')
      if (!modal) return
      if (noteIn) noteIn.value = ''
      modal.hidden = false
      window.setTimeout(() => noteIn?.focus(), 20)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:close-commit-modal',
    () => closeCommitModal(rt),
    { signal }
  )
  document.addEventListener(
    'wiki:update-draft-title',
    () => {
      updateEditorPreview(rt)
      scheduleEditorAutosave()
    },
    { signal }
  )
  document.addEventListener(
    'wiki:update-draft-body',
    () => {
      updateEditorPreview(rt)
      scheduleEditorAutosave()
      updateSuggest(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-graph-scope',
    (ev) => {
      const scope = (ev as CustomEvent<{ scope?: string }>).detail?.scope as
        | 'global'
        | 'local'
        | undefined
      if (!scope) return
      rt.graphScope = scope
      renderGraph(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-diff-mode',
    (ev) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode as
        | 'unified'
        | 'side'
        | undefined
      if (!mode) return
      rt.diffMode = mode
      renderDiff(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:restore-revision',
    () => {
      const page = getActivePage(rt)
      if (!page || !rt.diffFromId) return
      const restoredBody = getRevisionBody(page, rt.diffFromId)
      const lastRev = page.revisions[page.revisions.length - 1]
      if (lastRev && !lastRev.body) lastRev.body = page.body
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-diff-from',
    (ev) => {
      const id = (ev as CustomEvent<{ id?: string }>).detail?.id
      if (typeof id !== 'string') return
      rt.diffFromId = id
      renderDiff(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:select-diff-to',
    (ev) => {
      const id = (ev as CustomEvent<{ id?: string }>).detail?.id
      if (typeof id !== 'string') return
      rt.diffToId = id
      renderDiff(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:open-new-page-modal',
    () => openNewPageModal(rt),
    { signal }
  )
  document.addEventListener(
    'wiki:close-new-page-modal',
    () => closeNewPageModal(rt),
    { signal }
  )
  document.addEventListener(
    'wiki:open-palette',
    () => openPalette(rt),
    { signal }
  )
  document.addEventListener(
    'wiki:close-palette',
    () => closePalette(rt),
    { signal }
  )
  document.addEventListener(
    'wiki:filter-palette',
    (ev) => {
      const query = (ev as CustomEvent<{ query?: string }>).detail?.query ?? ''
      rt.paletteIndex = 0
      renderPaletteList(rt, query)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:create-page',
    () => {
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:save-revision',
    () => {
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
      if (stateEl) stateEl.textContent = `Saved ${nextRevId}`
      showToast(rt, `Saved revision ${nextRevId}`)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:export-vault',
    () => {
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
    },
    { signal }
  )
  document.addEventListener(
    'wiki:search-tree',
    (ev) => {
      const query = (ev as CustomEvent<{ query?: string }>).detail?.query ?? ''
      rt.treeQuery = query
      renderSidebar(rt)
    },
    { signal }
  )
  document.addEventListener(
    'wiki:copy-page-link',
    () => {
      void navigator.clipboard
        ?.writeText(window.location.href)
        .catch(() => undefined)
      showToast(rt, 'Link copied to clipboard')
    },
    { signal }
  )
  document.addEventListener(
    'wiki:toggle-pin',
    () => {
      const page = getActivePage(rt)
      if (!page) return
      page.pinned = !page.pinned
      saveState(rt)
      renderTopbar(rt)
      showToast(
        rt,
        page.pinned ? 'Pinned to Overview' : 'Removed from pinned guides'
      )
    },
    { signal }
  )
  document.addEventListener(
    'wiki:toggle-font',
    () => {
      rt.state.readerFont = rt.state.readerFont === 'serif' ? 'sans' : 'serif'
      saveState(rt)
      rt.root.dataset.readerFont = rt.state.readerFont
      renderTopbar(rt)
      showToast(
        rt,
        rt.state.readerFont === 'serif'
          ? 'Serif reading font enabled'
          : 'Sans-serif reading font enabled'
      )
    },
    { signal }
  )
  document.addEventListener(
    'wiki:export-markdown',
    () => {
      const page = getActivePage(rt)
      if (!page) return
      downloadFile(
        `${slugify(page.title)}.md`,
        `# ${page.title}\n\n${page.body}\n`,
        'text/markdown'
      )
      showToast(rt, 'Markdown downloaded')
    },
    { signal }
  )
}

export function setupWiki(event: Event): (() => void) | void {
  const root = event.target as WikiRoot
  const payload = loadPayload(root)
  if (!payload) {
    return
  }

  const controller = new AbortController()
  const state = loadState(payload.pages)
  const params = new URLSearchParams(window.location.search)
  const routeMode = root.dataset.routeMode === 'true'
  const ssrView = root.dataset.view as WikiViewMode | undefined
  const ssrPageId = root.dataset.pageId || null
  const pageParam = params.get('page')
  const modeParam = params.get('mode') as WikiViewMode | null
  const statusParam = params.get('status')
  const initialStatusFilter: WikiStatus | null =
    statusParam === 'stale' || statusParam === 'draft' ? statusParam : null

  let initialView: WikiViewMode =
    ssrView && ['home', 'read', 'edit', 'diff', 'graph'].includes(ssrView)
      ? ssrView
      : 'home'
  let initialPageId: string | null = ssrPageId

  if (!routeMode) {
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
  }

  const activeInitPage = initialPageId
    ? (state.pages.find((p) => p.id === initialPageId) ?? null)
    : null
  const initRevs = activeInitPage?.revisions ?? []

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
    homeStatusFilter: initialStatusFilter,
    treeQuery: '',
    editorPane: 'split',
    editorBaselineTitle: activeInitPage?.title ?? '',
    editorBaselineBody: activeInitPage?.body ?? '',
    editorDirty: false,
    autosaveTimer: null,
    diffFromId:
      initRevs.length > 1
        ? initRevs[initRevs.length - 2].id
        : (initRevs[0]?.id ?? null),
    diffToId: initRevs.length > 0 ? initRevs[initRevs.length - 1].id : null,
    diffMode: 'unified',
    graphScope: initialView === 'graph' && initialPageId ? 'local' : 'global',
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
    routeMode,
    signal: controller.signal
  }

  root.__wikiRt = rt

  let hasStoredWikiState = false
  try {
    hasStoredWikiState = Boolean(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    // WHY: localStorage may be inaccessible in restricted browsing modes.
  }

  if (
    !routeMode &&
    (initialView !== 'home' || initialPageId !== null || hasStoredWikiState)
  ) {
    syncView(rt, true)
  } else if (routeMode && initialView === 'read') {
    updateScrollSpy(rt)
  }

  bindGlobalSideEffects(rt)

  return () => {
    controller.abort()
    if (rt.toastTimer !== null) {
      window.clearTimeout(rt.toastTimer)
      rt.toastTimer = null
    }
    if (rt.autosaveTimer !== null) {
      window.clearTimeout(rt.autosaveTimer)
      rt.autosaveTimer = null
    }
    if (rt.confirmDeleteTimer !== null) {
      window.clearTimeout(rt.confirmDeleteTimer)
      rt.confirmDeleteTimer = null
    }
    if (rt.confirmResetTimer !== null) {
      window.clearTimeout(rt.confirmResetTimer)
      rt.confirmResetTimer = null
    }
    if (rt.scrollRaf !== null) {
      window.cancelAnimationFrame(rt.scrollRaf)
      rt.scrollRaf = null
    }
    if (root.__wikiRt === rt) {
      delete root.__wikiRt
    }
  }
}
