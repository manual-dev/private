import { morphDocument as patchDocument } from './morph.ts'

const sheetCache = new Map<string, CSSStyleSheet>()
const loadedIconSprites = new Set<string>()
let activeSheets: CSSStyleSheet[] = []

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

async function loadSheetsFromHeader(
  response: Response,
  signal: AbortSignal
): Promise<CSSStyleSheet[]> {
  const urls = parsePreloadHeader(response)

  if (urls.length === 0) {
    return []
  }

  return await Promise.all(
    urls.map((url) => loadStyleSheet(url, signal))
  )
}

function replaceAdoptedSheets(nextSheets: CSSStyleSheet[]): void {
  const previous = new Set(activeSheets)
  const kept = document.adoptedStyleSheets.filter(
    (sheet) => !previous.has(sheet)
  )

  document.adoptedStyleSheets = [...kept, ...nextSheets]
  activeSheets = nextSheets
}

export interface MorphLifecycle {
  onMount?: (node: Node) => void
  onUnmount?: (node: Node) => void
  onAttributeChange?: (element: Element, name: string) => void
}

async function morphDocument({
  response,
  signal,
  preservePosition,
  lifecycle
}: {
  response: Response
  signal: AbortSignal
  preservePosition: boolean
  lifecycle?: MorphLifecycle
}) {
  signal.throwIfAborted()

  const [html, nextSheets] = await Promise.all([
    response.text(),
    loadSheetsFromHeader(response, signal),
    ensureIconSpriteLoaded(response, signal)
  ])

  signal.throwIfAborted()

  const next = new DOMParser().parseFromString(html, 'text/html')
  const currentScripts = new Set(
    [
      ...document.head.querySelectorAll<HTMLScriptElement>(
        'script[type="module"][src]'
      )
    ].map((script) => script.src)
  )
  const scriptsToLoad = [
    ...next.head.querySelectorAll<HTMLScriptElement>(
      'script[type="module"][src]'
    )
  ]
    .map((script) => script.src)
    .filter((src) => !currentScripts.has(src))

  const previousSheets = activeSheets
  const nextSet = new Set(nextSheets)
  const toKeep = document.adoptedStyleSheets.filter(
    (sheet) => !nextSet.has(sheet)
  )

  document.adoptedStyleSheets = [...toKeep, ...nextSheets]
  patchDocument(document, next, {
    getKey: (node) =>
      node instanceof Element ? node.id || undefined : undefined,
    preserveFormState: preservePosition,
    onMount: lifecycle?.onMount,
    onUnmount: lifecycle?.onUnmount,
    onAttributeChange: lifecycle?.onAttributeChange
  })

  if (previousSheets.length > 0 || nextSheets.length > 0) {
    replaceAdoptedSheets(nextSheets)
  }

  if (scriptsToLoad.length > 0) {
    signal.throwIfAborted()
    await Promise.all(scriptsToLoad.map((src) => import(src)))
  }

  if (!preservePosition) {
    document.querySelector('main')?.focus({ preventScroll: true })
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

export async function visit(
  event,
  url,
  preservePosition,
  background,
  lifecycle?: MorphLifecycle
) {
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

    await morphDocument({
      response,
      signal: event.signal,
      preservePosition,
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
    }
  } catch (error) {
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
