import {
  mountLoad,
  syncLoadAttribute,
  unmountLoad
} from './events.ts'
import './live.ts'

const loadLifecycle = {
  onMount: mountLoad,
  onUnmount: unmountLoad,
  onAttributeChange: syncLoadAttribute
}

const serverPaths = new Set([
  '_ws',
  'api',
  'static',
  'public',
  'uploads',
  'tusd'
])

let navPromise: Promise<typeof import('./navigation.ts')> | undefined

function loadNavigation() {
  return (navPromise ??= import('./navigation.ts'))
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
    void loadNavigation().then((nav) =>
      nav.submitForm(url, event.formData, loadLifecycle)
    )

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

  const isSamePageFilter =
    event.navigationType !== 'traverse' &&
    !background &&
    url.pathname === location.pathname &&
    url.search !== location.search &&
    !url.hash

  const preservePosition =
    background ||
    (event.navigationType !== 'traverse' &&
      url.pathname === location.pathname &&
      !url.hash)

  event.intercept({
    scroll: 'manual',
    focusReset: 'manual',
    handler: async () => {
      const nav = await loadNavigation()

      return nav.visit(event, url, {
        preservePosition,
        background,
        lifecycle: loadLifecycle,
        allowFilterTransition: isSamePageFilter
      })
    }
  })
}

function roundScreen(value: number): number {
  return Math.min(2000, Math.max(100, Math.round(value / 100) * 100))
}

function syncScreenCookie(): void {
  const { innerWidth: width, innerHeight: height } = window

  if (!width || !height) {
    return
  }

  const dpr = window.devicePixelRatio || 1
  const value = `${roundScreen(width * dpr)}x${roundScreen(height * dpr)}`
  const current = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith('_dforum_screen='))
    ?.slice('_dforum_screen='.length)

  if (current === value) {
    return
  }

  const secure = location.protocol === 'https:' ? '; Secure' : ''

  document.cookie = `_dforum_screen=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
}

const vtClickKey = Symbol.for('dforum.vtLastClick')

document.addEventListener(
  'click',
  (event) => {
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
      href:
        new URL(anchor.href, location.href).pathname.replace(/\/+$/, '') ||
        '/',
      at: performance.now()
    }
  },
  { capture: true, passive: true }
)

let resizeTimer: number | undefined

syncScreenCookie()
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = window.setTimeout(syncScreenCookie, 250)
})
window.navigation?.addEventListener('navigate', navigate)
