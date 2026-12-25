import { morphDocument as patchDocument } from './morph.ts'

const serverPaths = new Set([
  '_ws',
  'api',
  'static',
  'public',
  'uploads'
])
const clientScriptField = '_dforum_client'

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

async function preloadFromHeader(
  response: Response,
  signal: AbortSignal
): Promise<void> {
  const urls = parsePreloadHeader(response)

  if (urls.length === 0) {
    return
  }

  const loaded = new Set(
    [
      ...document.head.querySelectorAll<HTMLLinkElement>(
        'link[rel="stylesheet"][href]'
      )
    ].map((link) => link.href)
  )
  const pending = urls
    .map((url) => new URL(url, location.href).href)
    .filter((href) => !loaded.has(href))

  if (pending.length === 0) {
    return
  }

  await Promise.all(
    pending.map(async (href) => {
      const res = await fetch(href, {
        signal,
        mode: 'same-origin',
        credentials: 'same-origin',
        headers: { Accept: 'text/css,*/*;q=0.1' }
      })

      await res.text()
    })
  )
}

async function morphDocument({ response, signal, preservePosition }) {
  signal.throwIfAborted()

  const [html] = await Promise.all([
    response.text(),
    preloadFromHeader(response, signal)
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

  patchDocument(document, next, {
    getKey: (node) =>
      node instanceof Element ? node.id || undefined : undefined,
    preserveFormState: preservePosition
  })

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

function navigate(event) {
  const url = new URL(event.destination.url)
  const background = event.navigationType === 'reload'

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
