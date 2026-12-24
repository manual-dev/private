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

  return 'home'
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

export function hideTooltip(): void {
  const tooltip = document.getElementById('rail-tooltip')

  if (tooltip) {
    tooltip.hidden = true
  }
}

export function showTooltip(event: Event): void {
  const target = event.currentTarget as HTMLElement
  const tooltip = document.getElementById('rail-tooltip')
  const tooltipText = document.getElementById('rail-tooltip-text')
  const tooltipKey = document.getElementById('rail-tooltip-key')

  if (
    !tooltip ||
    !tooltipText ||
    !tooltipKey ||
    window.innerWidth <= 560
  ) {
    return
  }

  const label = target.dataset.railLabel

  if (!label) {
    return
  }

  const rect = target.getBoundingClientRect()
  const key = target.dataset.railKey || ''

  tooltipText.textContent = label
  tooltipKey.textContent = key
  tooltipKey.hidden = !key
  tooltip.style.left = `${rect.right + 10}px`
  tooltip.style.top = `${rect.top + rect.height / 2}px`
  tooltip.hidden = false
}

export function emitRailAction(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const name = btn.dataset.railEmit

  hideTooltip()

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

  rail.dataset.activeApp = active
  for (const el of rail.querySelectorAll<HTMLAnchorElement>(
    '[data-app-link]'
  )) {
    const match = el.dataset.appLink === active

    if (match) {
      el.dataset.active = 'true'
      el.setAttribute('aria-current', 'page')
    } else {
      delete el.dataset.active
      el.removeAttribute('aria-current')
    }
  }
}

document.addEventListener('keydown', (event) => {
  if (!event.altKey || event.metaKey || event.ctrlKey) {
    return
  }

  const href = SHORTCUT_ROUTES[event.key]

  if (!href) {
    return
  }

  event.preventDefault()
  navigateTo(href)
})

window.navigation?.addEventListener('navigatesuccess', () =>
  syncRailActive(location.pathname)
)
window.addEventListener('popstate', () =>
  syncRailActive(location.pathname)
)

syncRailActive(location.pathname)
