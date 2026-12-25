import { morphDocument as patchDocument } from './morph.ts'

const serverPaths = new Set([
  '_ws',
  'api',
  'static',
  'public',
  'uploads'
])
const clientScriptField = '_dforum_client'

const sheetCache = new Map<string, CSSStyleSheet>()
let activeSheets: CSSStyleSheet[] = []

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

async function morphDocument({ response, signal, preservePosition }) {
  signal.throwIfAborted()

  const [html, nextSheets] = await Promise.all([
    response.text(),
    loadSheetsFromHeader(response, signal)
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
    preserveFormState: preservePosition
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

function enableClientMarks() {
  if (!window.navigation) {
    return
  }

  for (const field of document.querySelectorAll<HTMLInputElement>(
    `input[name="${clientScriptField}"]`
  )) {
    field.disabled = false
  }
}

export function refresh() {
  return window.navigation?.reload().finished
}

function isHtmlResponse(response: Response): boolean {
  return (
    (response.status === 200 || response.status === 404) &&
    response.headers.get('content-type')?.split(';')[0] ===
      'text/html'
  )
}

async function visit(event, url, preservePosition, background) {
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
      preservePosition
    })
  } catch (error) {
    if (background || event.signal.aborted) {
      throw error
    }

    location.reload()
  }
}

let activeFormSubmit: AbortController | undefined

async function submitForm(
  url: URL,
  formData: FormData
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
        preservePosition: true
      })
    } else if (response.status === 204) {
      await refresh()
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

function navigate(event) {
  const url = new URL(event.destination.url)
  const background = event.navigationType === 'reload'

  if (
    event.formData &&
    event.cancelable &&
    url.origin === location.origin &&
    url.pathname === '/api'
  ) {
    event.preventDefault()
    void submitForm(url, event.formData)

    return
  }

  if (
    !event.canIntercept ||
    event.hashChange ||
    event.downloadRequest !== null ||
    event.formData ||
    url.origin !== location.origin ||
    serverPaths.has(url.pathname.split('/')[1])
  ) {
    return
  }

  const preservePosition =
    background ||
    (event.navigationType !== 'traverse' &&
      url.pathname === location.pathname &&
      !url.hash)
  const reset = preservePosition ? 'manual' : 'after-transition'

  event.intercept({
    scroll: reset,
    focusReset: reset,
    handler: () => visit(event, url, preservePosition, background)
  })
}

window.navigation?.addEventListener('navigate', navigate)
window.navigation?.addEventListener(
  'navigatesuccess',
  enableClientMarks
)

enableClientMarks()
