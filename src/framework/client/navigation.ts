import { morphDocument as patchDocument } from './morph.ts'
import {
  applyMorphNames,
  applyScrollForTransition,
  classifyTransition,
  predecodeMorphImages,
  resolveMorphTargets,
  saveCurrentScroll
} from './transitions.ts'

import type { AppliedMorphSet, TransitionType } from './transitions.ts'

const sheetCache = new Map<string, CSSStyleSheet>()
const loadedIconSprites = new Set<string>()
const loadedScripts = new Set<string>()
let activeSheets: CSSStyleSheet[] = []
let activeSheetUrls: string[] = []

async function ensureIconSpriteLoaded(
  response: Response,
  signal: AbortSignal
): Promise<void> {
  const url = response.headers.get('x-icons')

  if (!url) {
    return
  }

  const href = new URL(url, location.href).href

  if (loadedIconSprites.has(href)) {
    return
  }

  const res = await fetch(href, {
    signal,
    mode: 'same-origin',
    credentials: 'same-origin',
    headers: { Accept: 'image/svg+xml,*/*;q=0.1' }
  })

  if (!res.ok) {
    return
  }

  const markup = await res.text()
  const doc = new DOMParser().parseFromString(markup, 'text/html')
  const nextSprite = doc.getElementById('icon-sprite')

  if (!nextSprite) {
    loadedIconSprites.add(href)

    return
  }

  let currentSprite: Element | null = document.getElementById('icon-sprite')

  if (!currentSprite) {
    currentSprite = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    )
    currentSprite.id = 'icon-sprite'
    currentSprite.setAttribute('hidden', '')
    currentSprite.setAttribute('aria-hidden', 'true')
    currentSprite.setAttribute('data-morph-ignore', '')
    document.body.append(currentSprite)
  }

  const existingIds = new Set(
    [...currentSprite.querySelectorAll('symbol[id]')].map(
      (symbol) => symbol.id
    )
  )

  for (const symbol of nextSprite.querySelectorAll('symbol[id]')) {
    if (!existingIds.has(symbol.id)) {
      currentSprite.append(document.importNode(symbol, true))
      existingIds.add(symbol.id)
    }
  }

  loadedIconSprites.add(href)
}

function parsePreloadHeader(response: Response): string[] {
  const raw = response.headers.get('x-preload')

  if (!raw) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(raw)

    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function normalizeUrls(urls: readonly string[]): string[] {
  return urls.map((url) => new URL(url, location.href).href)
}

function sameUrls(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) {
    return false
  }

  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      return false
    }
  }

  return true
}

function readInlineViewStyles():
  | { urls: string[]; headKeys: Set<string> }
  | undefined {
  const styleEl = document.getElementById('view-styles')
  const metaEl =
    document.head.querySelector<HTMLMetaElement>('meta[name="x-styles"]')

  if (styleEl && metaEl?.content) {
    try {
      const parsed: unknown = JSON.parse(metaEl.content)

      if (
        Array.isArray(parsed) &&
        parsed.every((item): item is string => typeof item === 'string')
      ) {
        return {
          urls: normalizeUrls(parsed),
          headKeys: new Set(['id:view-styles', 'meta:name:x-styles'])
        }
      }
    } catch {
      return undefined
    }
  }

  const links = [
    ...document.head.querySelectorAll<HTMLLinkElement>(
      'link[rel="stylesheet"][href]'
    )
  ].filter((link) => {
    const rawHref = link.getAttribute('href')

    if (!rawHref) {
      return false
    }

    const resolved = new URL(rawHref, location.href)

    return (
      resolved.origin === location.origin &&
      resolved.pathname.startsWith('/static/')
    )
  })

  if (links.length === 0) {
    return undefined
  }

  const urls: string[] = []
  const headKeys = new Set<string>()

  for (const link of links) {
    const rel = link.getAttribute('rel') ?? ''
    const rawHref = link.getAttribute('href') ?? ''

    urls.push(new URL(rawHref, location.href).href)
    headKeys.add(`link:${rel.toLowerCase()}:${rawHref}`)
  }

  return { urls, headKeys }
}

async function loadStyleSheet(
  url: string,
  signal: AbortSignal
): Promise<CSSStyleSheet> {
  const href = new URL(url, location.href).href
  const cached = sheetCache.get(href)

  if (cached) {
    return cached
  }

  const response = await fetch(href, {
    signal,
    mode: 'same-origin',
    credentials: 'same-origin',
    headers: { Accept: 'text/css,*/*;q=0.1' }
  })

  if (!response.ok) {
    throw new Error(`Could not load stylesheet ${url}`)
  }

  const css = await response.text()
  const sheet = new CSSStyleSheet()

  await sheet.replace(css)
  sheetCache.set(href, sheet)

  return sheet
}

async function loadSheetsFromUrls(
  urls: readonly string[],
  signal: AbortSignal
): Promise<CSSStyleSheet[]> {
  if (urls.length === 0) {
    return []
  }

  return await Promise.all(
    urls.map((url) => loadStyleSheet(url, signal))
  )
}

function replaceAdoptedSheets(
  nextSheets: CSSStyleSheet[],
  nextUrls: string[]
): void {
  const previous = new Set(activeSheets)
  const kept = document.adoptedStyleSheets.filter(
    (sheet) => !previous.has(sheet)
  )

  document.adoptedStyleSheets = [...kept, ...nextSheets]
  activeSheets = nextSheets
  activeSheetUrls = nextUrls
}

export interface MorphLifecycle {
  onMount?: (node: Node) => void
  onUnmount?: (node: Node) => void
  onAttributeChange?: (element: Element, name: string) => void
}

let activeTransition: ViewTransition | undefined
let activeCleanup: (() => void) | undefined

function cancelActiveTransition(): void {
  if (activeTransition) {
    try {
      activeTransition.skipTransition()
    } catch {
      // Ignore InvalidStateError if already finished.
    }
    activeTransition = undefined
  }
  activeCleanup?.()
  activeCleanup = undefined
}

function shouldAnimateTransition(animate: boolean): boolean {
  return (
    animate &&
    document.visibilityState === 'visible' &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function startTypedTransition(
  update: () => void,
  type: TransitionType
): ViewTransition {
  const doc = document as Document & {
    startViewTransition: (
      arg: (() => void) | { update: () => void; types?: string[] }
    ) => ViewTransition
  }

  try {
    return doc.startViewTransition({ update, types: [type] })
  } catch {
    return doc.startViewTransition(update)
  }
}

interface MorphCommitInput {
  next: Document
  nextSheets: CSSStyleSheet[]
  nextUrls: string[]
  skipStyleSwap: boolean
  preservePosition: boolean
  preserveHeadKeys?: ReadonlySet<string>
  lifecycle?: MorphLifecycle
}

function commitMorph({
  next,
  nextSheets,
  nextUrls,
  skipStyleSwap,
  preservePosition,
  preserveHeadKeys,
  lifecycle
}: MorphCommitInput): void {
  const previousSheets = activeSheets

  if (!skipStyleSwap) {
    const nextSet = new Set(nextSheets)
    const toKeep = document.adoptedStyleSheets.filter(
      (sheet) => !nextSet.has(sheet)
    )

    document.adoptedStyleSheets = [...toKeep, ...nextSheets]
  }

  patchDocument(document, next, {
    getKey: (node) =>
      node instanceof Element ? node.id || undefined : undefined,
    preserveFormState: preservePosition,
    preserveHeadKeys,
    onMount: lifecycle?.onMount,
    onUnmount: lifecycle?.onUnmount,
    onAttributeChange: lifecycle?.onAttributeChange
  })

  if (!skipStyleSwap && (previousSheets.length > 0 || nextSheets.length > 0)) {
    replaceAdoptedSheets(nextSheets, nextUrls)
  }
}

async function morphDocument({
  response,
  signal,
  preservePosition,
  transitionType,
  fromUrl,
  toUrl,
  isTraverse = false,
  fromEntryKey,
  toEntryKey,
  lifecycle
}: {
  response: Response
  signal: AbortSignal
  preservePosition: boolean
  transitionType?: TransitionType
  fromUrl?: URL
  toUrl?: URL
  isTraverse?: boolean
  fromEntryKey?: string
  toEntryKey?: string
  lifecycle?: MorphLifecycle
}) {
  signal.throwIfAborted()

  const nextUrls = normalizeUrls(parsePreloadHeader(response))
  const inlineState = readInlineViewStyles()
  const keepInlineStyles =
    inlineState !== undefined && sameUrls(inlineState.urls, nextUrls)
  const reuseAdoptedSheets =
    !keepInlineStyles &&
    activeSheets.length > 0 &&
    sameUrls(activeSheetUrls, nextUrls)
  const skipStyleSwap = keepInlineStyles || reuseAdoptedSheets

  const [html, nextSheets] = await Promise.all([
    response.text(),
    skipStyleSwap
      ? Promise.resolve(activeSheets)
      : loadSheetsFromUrls(nextUrls, signal),
    ensureIconSpriteLoaded(response, signal)
  ])

  signal.throwIfAborted()

  const next = new DOMParser().parseFromString(html, 'text/html')

  for (const script of document.head.querySelectorAll<HTMLScriptElement>(
    'script[type="module"][src]'
  )) {
    loadedScripts.add(script.src)
  }

  const scriptsToLoad = [
    ...next.head.querySelectorAll<HTMLScriptElement>(
      'script[type="module"][src]'
    )
  ]
    .map((script) => script.src)
    .filter((src) => !loadedScripts.has(src))

  if (scriptsToLoad.length > 0) {
    // WHY: Import route bundles before morphing so onload handlers are registered when onMount runs.
    await Promise.all(
      scriptsToLoad.map(async (src) => {
        await import(src)
        loadedScripts.add(src)
      })
    )
    signal.throwIfAborted()
  }

  const preserveHeadKeys = new Set<string>(['id:view-transitions'])
  if (keepInlineStyles) {
    for (const key of inlineState.headKeys) {
      preserveHeadKeys.add(key)
    }
  }

  const commitInput: MorphCommitInput = {
    next,
    nextSheets,
    nextUrls,
    skipStyleSwap,
    preservePosition,
    preserveHeadKeys,
    lifecycle
  }

  if (
    !shouldAnimateTransition(transitionType !== undefined) ||
    !transitionType
  ) {
    cancelActiveTransition()
    if (!preservePosition) {
      saveCurrentScroll(fromEntryKey)
    }
    commitMorph(commitInput)
    applyScrollForTransition(isTraverse, toEntryKey, preservePosition)
    if (!preservePosition) {
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    return
  }

  const morphTargets =
    fromUrl && toUrl
      ? resolveMorphTargets(fromUrl, toUrl, transitionType)
      : []

  if (morphTargets.length > 0) {
    await predecodeMorphImages(next, morphTargets)
    signal.throwIfAborted()
  }

  // WHY: Cancel any in-flight transition cleanly so rapid navigations never queue or leak names.
  cancelActiveTransition()
  saveCurrentScroll(fromEntryKey)

  document.documentElement.dataset.vtSwap = 'true'
  const oldMorphs = applyMorphNames(morphTargets, true)
  let newMorphs: AppliedMorphSet | undefined

  const cleanup = () => {
    oldMorphs.clear()
    newMorphs?.clear()
    delete document.documentElement.dataset.vtSwap
  }

  activeCleanup = cleanup

  let transition: ViewTransition
  try {
    transition = startTypedTransition(() => {
      if (signal.aborted) {
        return
      }
      commitMorph(commitInput)
      applyScrollForTransition(isTraverse, toEntryKey, preservePosition)
      oldMorphs.clear()
      newMorphs = applyMorphNames(morphTargets, false)
    }, transitionType)
  } catch {
    cleanup()
    activeCleanup = undefined
    commitMorph(commitInput)
    applyScrollForTransition(isTraverse, toEntryKey, preservePosition)
    if (!preservePosition) {
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    return
  }

  activeTransition = transition
  void transition.ready.catch(() => {})
  void transition.finished
    .catch(() => {})
    .finally(() => {
      if (activeCleanup === cleanup) {
        cleanup()
        activeCleanup = undefined
      }
      if (activeTransition === transition) {
        activeTransition = undefined
      }
      if (!preservePosition && !signal.aborted) {
        document.querySelector('main')?.focus({ preventScroll: true })
      }
    })

  try {
    await transition.updateCallbackDone
  } catch {
    cleanup()
  }
}

export function refresh() {
  return window.navigation?.reload().finished
}

function isHtmlResponse(response: Response): boolean {
  return (
    (response.status === 200 || response.status === 404) &&
    response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ===
      'text/html'
  )
}

export interface VisitOptions {
  preservePosition: boolean
  background: boolean
  lifecycle?: MorphLifecycle
  allowFilterTransition?: boolean
}

export async function visit(
  event,
  url: URL,
  {
    preservePosition,
    background,
    lifecycle,
    allowFilterTransition = false
  }: VisitOptions
) {
  const fromUrl = new URL(location.href)
  const isTraverse = event?.navigationType === 'traverse'
  const fromEntryKey = window.navigation?.currentEntry?.key
  const toEntryKey = event?.destination?.key

  try {
    const response = await fetch(url, {
      signal: event.signal,
      mode: 'same-origin',
      redirect: 'manual',
      headers: { 'Accept': 'text/html', 'App-Navigation': '1' }
    })

    if (!isHtmlResponse(response)) {
      throw new Error(`Could not load ${url.pathname}`)
    }

    const transitionType =
      !background && (!preservePosition || allowFilterTransition)
        ? classifyTransition(fromUrl, url, event)
        : undefined

    await morphDocument({
      response,
      signal: event.signal,
      preservePosition,
      transitionType,
      fromUrl,
      toUrl: url,
      isTraverse,
      fromEntryKey,
      toEntryKey,
      lifecycle
    })
  } catch (error) {
    if (background || event.signal.aborted) {
      throw error
    }

    location.reload()
  }
}

let activeFormSubmit: AbortController | undefined

export async function submitForm(
  url: URL,
  formData: FormData,
  lifecycle?: MorphLifecycle
): Promise<void> {
  activeFormSubmit?.abort()

  const controller = new AbortController()

  activeFormSubmit = controller

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
      mode: 'same-origin',
      credentials: 'same-origin',
      headers: { 'Accept': 'text/html', 'App-Navigation': '1' }
    })

    if (isHtmlResponse(response)) {
      await morphDocument({
        response,
        signal: controller.signal,
        preservePosition: true,
        lifecycle
      })
    } else if (response.status === 204) {
      await refresh()
    }
  } catch {
    if (controller.signal.aborted) {
      return
    }

    location.reload()
  } finally {
    if (activeFormSubmit === controller) {
      activeFormSubmit = undefined
    }
  }
}
