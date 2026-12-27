import * as tooltipBrowser from './Tooltip/browser.ts'

const SHORTCUT_ROUTES: Record<string, string> = {
  '0': '/',
  '1': '/forum',
  '2': '/chat',
  '3': '/social',
  '4': '/blog',
  '5': '/events',
  '6': '/hangouts',
  '7': '/wiki',
  '8': '/news',
  '9': '/marketplace'
}

const trailingSlashes = /\/+$/

function resolveActive(pathname: string): string {
  const clean = pathname.replace(trailingSlashes, '') || '/'

  if (clean === '/') {
    return 'home'
  }

  if (clean === '/themes' || clean.startsWith('/themes/')) {
    return 'themes'
  }

  if (clean === '/marketplace' || clean.startsWith('/marketplace/')) {
    return 'store'
  }

  for (const [key, href] of Object.entries(SHORTCUT_ROUTES)) {
    if (key === '0') {
      continue
    }

    if (clean === href || clean.startsWith(`${href}/`)) {
      return href.slice(1)
    }
  }

  return ''
}

function navigateTo(href: string): void {
  const nav = (
    window as unknown as {
      navigation?: { navigate?: (url: string) => void }
    }
  ).navigation

  if (nav?.navigate) {
    nav.navigate(href)
  } else {
    location.href = href
  }
}

export function emitRailAction(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const name = btn.dataset.railEmit

  tooltipBrowser.hideTooltip()

  if (!name) {
    return
  }

  btn.dispatchEvent(
    new CustomEvent(name, {
      bubbles: true,
      detail: { trigger: btn }
    })
  )
}

export function syncRailActive(pathname = location.pathname): void {
  const rail = document.getElementById('rail')

  if (!rail) {
    return
  }

  const active = resolveActive(pathname)

  if (active && active !== 'themes') {
    if (rail.dataset.activeApp !== active) {
      rail.dataset.activeApp = active
    }
  } else if (rail.dataset.activeApp !== undefined) {
    delete rail.dataset.activeApp
  }

  for (const el of rail.querySelectorAll<HTMLAnchorElement>(
    '[data-app-link], a[href="/themes"]'
  )) {
    const key = el.dataset.appLink ?? 'themes'
    const match = key === active

    if (match) {
      if (el.dataset.active !== 'true') {
        el.dataset.active = 'true'
      }
      if (el.getAttribute('aria-current') !== 'page') {
        el.setAttribute('aria-current', 'page')
      }
    } else {
      if (el.dataset.active !== undefined) {
        delete el.dataset.active
      }
      if (el.hasAttribute('aria-current')) {
        el.removeAttribute('aria-current')
      }
    }
  }
}

export function setupRail(_event: Event): () => void {
  const controller = new AbortController()
  const { signal } = controller

  document.addEventListener(
    'keydown',
    (event) => {
      if (!event.altKey || event.metaKey || event.ctrlKey) {
        return
      }

      const href = SHORTCUT_ROUTES[event.key]

      if (!href) {
        return
      }

      event.preventDefault()
      navigateTo(href)
    },
    { signal }
  )

  window.navigation?.addEventListener(
    'navigatesuccess',
    () => syncRailActive(location.pathname),
    { signal }
  )
  window.addEventListener(
    'popstate',
    () => syncRailActive(location.pathname),
    { signal }
  )

  syncRailActive(location.pathname)

  return () => controller.abort()
}
