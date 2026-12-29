/* View Transition orchestration utilities inspired by vtbag.dev:
 * - Turn-signal direction classification (rail, tabs, sidebar rooms, history index)
 * - Utensil-drawer dynamic scoped morph naming (viewport-filtered, deduplicated, auto-cleaned)
 * - Cam-shaft scroll state capture, instant reset on push, and restore on traverse
 * - Image decode guard so hero morphs never snapshot blank frames
 */

export type TransitionType =
  | 'app-down'
  | 'app-up'
  | 'sheet-in'
  | 'sheet-out'
  | 'drill-in'
  | 'drill-out'
  | 'tab-forward'
  | 'tab-back'
  | 'room-forward'
  | 'room-back'
  | 'filter-swap'
  | 'crossfade'

export interface MorphTarget {
  attr: 'data-vt-media' | 'data-vt-title' | 'data-vt-avatar'
  key: string
  name: string
  className: 'vt-morph-media' | 'vt-morph-title' | 'vt-morph-avatar'
}

const trailingSlashes = /\/+$/
const safeIdentChars = /[^a-zA-Z0-9_-]/g
const wikiSubpageSuffix = /\/(edit|history)$/

function normalizePath(pathname: string): string {
  return pathname.replace(trailingSlashes, '') || '/'
}

function toSafeName(prefix: string, rawKey: string): string {
  return `${prefix}-${rawKey.replace(safeIdentChars, '-')}`
}

function getAppRoot(pathname: string): string {
  const clean = normalizePath(pathname)
  if (clean === '/') {
    return '/'
  }
  return `/${clean.split('/')[1]}`
}

function getPathDepth(pathname: string): number {
  const clean = normalizePath(pathname)
  return clean === '/' ? 0 : clean.split('/').filter(Boolean).length
}

function getRailOrder(pathname: string): number {
  const clean = normalizePath(pathname)
  const links = document.querySelectorAll<HTMLAnchorElement>('#rail a[href]')

  for (let i = 0; i < links.length; i += 1) {
    const href = normalizePath(new URL(links[i].href, location.href).pathname)
    if (
      href === '/'
        ? clean === '/'
        : clean === href || clean.startsWith(`${href}/`)
    ) {
      return i
    }
  }

  return -1
}

/* Explicit sibling tab orders per app (turn-signal pattern). */
const TAB_ORDERS: Record<string, string[]> = {
  '/events': ['/events', '/events/week', '/events/month', '/events/map'],
  '/marketplace': [
    '/marketplace',
    '/marketplace/ledger',
    '/marketplace/wanted',
    '/marketplace/saved'
  ],
  '/social': ['/social', '/social/saved'],
  '/wiki': ['/wiki', '/wiki/graph']
}

function getSidebarRoomOrder(appRoot: string, pathname: string): number {
  const clean = normalizePath(pathname)
  const sidebar = document.getElementById('window-sidebar')
  if (!sidebar) {
    return -1
  }

  const links = sidebar.querySelectorAll<HTMLAnchorElement>('a[href]')
  let idx = 0

  for (const link of links) {
    const href = normalizePath(new URL(link.href, location.href).pathname)
    if (!href.startsWith(`${appRoot}/`)) {
      continue
    }
    if (href === clean) {
      return idx
    }
    idx += 1
  }

  return -1
}

function getWikiSubpageOrder(pathname: string): number | undefined {
  const clean = normalizePath(pathname)
  if (clean.startsWith('/wiki/page/')) {
    if (clean.endsWith('/edit')) {
      return 1
    }
    if (clean.endsWith('/history')) {
      return 2
    }
    return 0
  }
  return undefined
}

export function classifyTransition(
  fromUrl: URL,
  toUrl: URL,
  navEvent?: { navigationType?: string; destination?: { index?: number } }
): TransitionType {
  const fromPath = normalizePath(fromUrl.pathname)
  const toPath = normalizePath(toUrl.pathname)

  if (fromPath === toPath && fromUrl.search !== toUrl.search) {
    return 'filter-swap'
  }

  if (toPath === '/themes' || toPath.startsWith('/themes/')) {
    return 'sheet-in'
  }

  if (fromPath === '/themes' || fromPath.startsWith('/themes/')) {
    return 'sheet-out'
  }

  const fromRoot = getAppRoot(fromPath)
  const toRoot = getAppRoot(toPath)

  if (fromRoot !== toRoot) {
    const fromIdx = getRailOrder(fromPath)
    const toIdx = getRailOrder(toPath)

    if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
      return toIdx > fromIdx ? 'app-down' : 'app-up'
    }

    return 'app-down'
  }

  // Same-app directional sibling tabs (Events, Marketplace, Social, Wiki).
  const tabList = TAB_ORDERS[fromRoot]
  if (tabList) {
    const fromTab = tabList.indexOf(fromPath)
    const toTab = tabList.indexOf(toPath)
    if (fromTab >= 0 && toTab >= 0 && fromTab !== toTab) {
      return toTab > fromTab ? 'tab-forward' : 'tab-back'
    }
  }

  // Wiki page read <-> edit <-> history tabs on the same page ID.
  if (fromRoot === '/wiki') {
    const fromBase = fromPath.replace(wikiSubpageSuffix, '')
    const toBase = toPath.replace(wikiSubpageSuffix, '')
    if (fromBase === toBase && fromBase.startsWith('/wiki/page/')) {
      const fromSub = getWikiSubpageOrder(fromPath)
      const toSub = getWikiSubpageOrder(toPath)
      if (fromSub !== undefined && toSub !== undefined && fromSub !== toSub) {
        return toSub > fromSub ? 'tab-forward' : 'tab-back'
      }
    }
  }

  // Chat / Hangouts room switching ordered by sidebar list position.
  if (
    (fromRoot === '/chat' || fromRoot === '/hangouts') &&
    fromPath.startsWith(`${fromRoot}/`) &&
    toPath.startsWith(`${fromRoot}/`)
  ) {
    const fromRoom = getSidebarRoomOrder(fromRoot, fromPath)
    const toRoom = getSidebarRoomOrder(fromRoot, toPath)
    if (fromRoom >= 0 && toRoom >= 0 && fromRoom !== toRoom) {
      return toRoom > fromRoom ? 'room-forward' : 'room-back'
    }
    return 'room-forward'
  }

  const fromDepth = getPathDepth(fromPath)
  const toDepth = getPathDepth(toPath)

  if (toDepth > fromDepth) {
    return 'drill-in'
  }

  if (toDepth < fromDepth) {
    return 'drill-out'
  }

  if (
    navEvent?.navigationType === 'traverse' &&
    typeof navEvent.destination?.index === 'number' &&
    typeof window.navigation?.currentEntry?.index === 'number'
  ) {
    return navEvent.destination.index < window.navigation.currentEntry.index
      ? 'drill-out'
      : 'drill-in'
  }

  return 'crossfade'
}

/* ============================================================================
 * Entity extraction for two-way shared-element morphs
 * ============================================================================ */

function decodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export function extractMorphKeyFromPath(pathname: string): string | undefined {
  const clean = normalizePath(pathname)
  const parts = clean.split('/').filter(Boolean)

  if (parts[0] === 'forum' && parts.length === 2) {
    return `forum:${decodeSegment(parts[1])}`
  }

  if (parts[0] === 'blog' && parts.length === 2) {
    return `blog:${decodeSegment(parts[1])}`
  }

  if (parts[0] === 'marketplace' && parts[1] === 'item' && parts.length === 3) {
    return `market:${decodeSegment(parts[2])}`
  }

  if (
    parts[0] === 'events' &&
    parts.length === 2 &&
    parts[1] !== 'week' &&
    parts[1] !== 'month' &&
    parts[1] !== 'map'
  ) {
    return `event:${decodeSegment(parts[1])}`
  }

  if (parts[0] === 'social' && parts[1] === 'post' && parts.length === 3) {
    return `social:${decodeSegment(parts[2])}`
  }

  return undefined
}

export function resolveMorphTargets(
  fromUrl: URL,
  toUrl: URL,
  type: TransitionType
): MorphTarget[] {
  if (type !== 'drill-in' && type !== 'drill-out') {
    return []
  }

  const key =
    type === 'drill-in'
      ? extractMorphKeyFromPath(toUrl.pathname)
      : extractMorphKeyFromPath(fromUrl.pathname)

  if (!key) {
    return []
  }

  const [scope] = key.split(':')
  const targets: MorphTarget[] = []

  if (scope === 'blog' || scope === 'market' || scope === 'event') {
    targets.push({
      attr: 'data-vt-media',
      key,
      name: toSafeName('vt-media', key),
      className: 'vt-morph-media'
    })
  }

  if (
    scope === 'forum' ||
    scope === 'blog' ||
    scope === 'market' ||
    scope === 'event'
  ) {
    targets.push({
      attr: 'data-vt-title',
      key,
      name: toSafeName('vt-title', key),
      className: 'vt-morph-title'
    })
  }

  if (scope === 'social') {
    targets.push({
      attr: 'data-vt-avatar',
      key,
      name: toSafeName('vt-avatar', key),
      className: 'vt-morph-avatar'
    })
  }

  return targets
}

/* ============================================================================
 * Click source tracking (utensil-drawer pattern)
 * ============================================================================ */

const vtClickKey = Symbol.for('dforum.vtLastClick')

interface LastClickRecord {
  el: Element
  href: string
  at: number
}

function getLastClick(): LastClickRecord | undefined {
  return (globalThis as Record<symbol, unknown>)[vtClickKey] as
    | LastClickRecord
    | undefined
}

export function recordNavClick(event: Event): void {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }
  const anchor = target.closest('a[href]')
  if (!(anchor instanceof HTMLAnchorElement)) {
    return
  }
  ;(globalThis as Record<symbol, unknown>)[vtClickKey] = {
    el: anchor,
    href: normalizePath(new URL(anchor.href, location.href).pathname),
    at: performance.now()
  }
}

function isInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) {
    return false
  }
  return (
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  )
}

function pickCandidate(
  attr: MorphTarget['attr'],
  key: string,
  preferOrigin: boolean
): HTMLElement | undefined {
  const matches = [
    ...document.querySelectorAll<HTMLElement>(`[${attr}="${CSS.escape(key)}"]`)
  ]
  if (matches.length === 0) {
    return undefined
  }

  const lastClick = getLastClick()
  if (preferOrigin && lastClick && performance.now() - lastClick.at < 1500) {
    const insideClick = matches.find(
      (el) =>
        lastClick.el.contains(el) ||
        el.closest('article, a')?.contains(lastClick.el)
    )
    if (insideClick && isInViewport(insideClick)) {
      return insideClick
    }
  }

  return matches.find(isInViewport)
}

export interface AppliedMorphSet {
  elements: HTMLElement[]
  clear: () => void
}

function applyStyles(
  target: HTMLElement,
  name: string,
  className: string
): void {
  const style = target.style as CSSStyleDeclaration & {
    viewTransitionName: string
    viewTransitionClass: string
  }
  style.viewTransitionName = name
  style.viewTransitionClass = className
}

function clearStyles(target: HTMLElement): void {
  const style = target.style as CSSStyleDeclaration & {
    viewTransitionName: string
    viewTransitionClass: string
  }
  style.viewTransitionName = ''
  style.viewTransitionClass = ''
}

export function applyMorphNames(
  targets: readonly MorphTarget[],
  preferOrigin: boolean
): AppliedMorphSet {
  const elements: HTMLElement[] = []
  const usedNames = new Set<string>()
  const usedElements = new Set<HTMLElement>()

  for (const target of targets) {
    if (usedNames.has(target.name)) {
      continue
    }
    const el = pickCandidate(target.attr, target.key, preferOrigin)
    if (!el || usedElements.has(el)) {
      continue
    }
    applyStyles(el, target.name, target.className)
    usedNames.add(target.name)
    usedElements.add(el)
    elements.push(el)
  }

  return {
    elements,
    clear() {
      for (const el of elements) {
        clearStyles(el)
      }
      elements.length = 0
    }
  }
}

/* Pre-decode target hero/media images so the new snapshot never flashes blank. */
export async function predecodeMorphImages(
  nextDoc: Document,
  targets: readonly MorphTarget[],
  timeoutMs = 120
): Promise<void> {
  const urls = new Set<string>()
  for (const target of targets) {
    if (target.attr !== 'data-vt-media' && target.attr !== 'data-vt-avatar') {
      continue
    }
    const el = nextDoc.querySelector(`[${target.attr}="${CSS.escape(target.key)}"]`)
    const img =
      el instanceof HTMLImageElement
        ? el
        : el?.querySelector('img')
    const src = img?.getAttribute('src')
    if (src) {
      urls.add(src)
    }
  }

  if (urls.size === 0) {
    return
  }

  const decodeAll = Promise.allSettled(
    [...urls].map(async (src) => {
      const img = new Image()
      img.referrerPolicy = 'no-referrer'
      img.src = src
      if (typeof img.decode === 'function') {
        await img.decode()
      }
    })
  )

  await Promise.race([
    decodeAll,
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs))
  ])
}

/* ============================================================================
 * Scroll container save / reset / restore (cam-shaft pattern)
 * ============================================================================ */

const scrollPositions = new Map<string, Map<string, number>>()

function getScrollContainers(): Array<{ key: string; el: HTMLElement }> {
  const out: Array<{ key: string; el: HTMLElement }> = []
  const body = document.getElementById('window-body')
  if (body) {
    out.push({ key: '#window-body', el: body })
  }

  for (const el of document.querySelectorAll<HTMLElement>('[data-vt-scroll]')) {
    const key =
      el.getAttribute('data-vt-scroll') ||
      (el.id ? `#${el.id}` : '')
    if (key) {
      out.push({ key, el })
    }
  }

  return out
}

export function saveCurrentScroll(entryKey: string | undefined): void {
  if (!entryKey) {
    return
  }
  const saved = new Map<string, number>()
  for (const { key, el } of getScrollContainers()) {
    if (el.scrollTop > 0) {
      saved.set(key, el.scrollTop)
    }
  }
  if (saved.size > 0) {
    scrollPositions.set(entryKey, saved)
  } else {
    scrollPositions.delete(entryKey)
  }
}

export function applyScrollForTransition(
  isTraverse: boolean,
  targetEntryKey: string | undefined,
  preservePosition: boolean
): void {
  if (preservePosition) {
    return
  }

  const saved =
    isTraverse && targetEntryKey
      ? scrollPositions.get(targetEntryKey)
      : undefined

  for (const { key, el } of getScrollContainers()) {
    const nextTop = saved?.get(key) ?? 0
    if (el.scrollTop !== nextTop) {
      el.scrollTop = nextTop
    }
  }
}
