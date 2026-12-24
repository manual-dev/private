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

console.log('rail loads')

function resolveActive(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/') return 'home'
  if (clean === '/marketplace' || clean.startsWith('/marketplace/'))
    return 'store'
  for (const [key, href] of Object.entries(SHORTCUT_ROUTES)) {
    if (key === '0') continue
    if (clean === href || clean.startsWith(`${href}/`))
      return href.slice(1)
  }
  return 'home'
}

function navigateTo(href: string): void {
  const nav = (
    window as unknown as {
      navigation?: { navigate?: (url: string) => void }
    }
  ).navigation
  if (nav?.navigate) nav.navigate(href)
  else location.href = href
}

export function syncRailActive(pathname = location.pathname): void {
  const rail = document.getElementById('rail')
  if (!rail) return
  const active = resolveActive(pathname)
  rail.dataset.activeApp = active
  rail
    .querySelectorAll<HTMLAnchorElement>('[data-app-link]')
    .forEach((el) => {
      const match = el.dataset.appLink === active
      if (match) {
        el.dataset.active = 'true'
        el.setAttribute('aria-current', 'page')
      } else {
        delete el.dataset.active
        el.removeAttribute('aria-current')
      }
    })
}

export function initRail(): void {
  const rail = document.getElementById('rail')
  if (!rail || rail.dataset.railWired === 'true') return
  rail.dataset.railWired = 'true'

  const tooltip = document.getElementById('rail-tooltip')
  const tooltipText = document.getElementById('rail-tooltip-text')
  const tooltipKey = document.getElementById('rail-tooltip-key')

  const hideTooltip = () => {
    if (tooltip) tooltip.hidden = true
  }

  const showTooltip = (target: HTMLElement) => {
    if (
      !tooltip ||
      !tooltipText ||
      !tooltipKey ||
      window.innerWidth <= 560
    )
      return
    const label = target.dataset.railLabel
    if (!label) return
    const rect = target.getBoundingClientRect()
    const key = target.dataset.railKey || ''
    tooltipText.textContent = label
    tooltipKey.textContent = key
    tooltipKey.hidden = !key
    tooltip.style.left = `${rect.right + 10}px`
    tooltip.style.top = `${rect.top + rect.height / 2}px`
    tooltip.hidden = false
  }

  rail.addEventListener('pointerover', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-rail-label]'
    )
    if (target) showTooltip(target)
  })
  rail.addEventListener('pointerout', (e) => {
    if ((e.target as HTMLElement).closest('[data-rail-label]'))
      hideTooltip()
  })
  rail.addEventListener('focusin', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-rail-label]'
    )
    if (target) showTooltip(target)
  })
  rail.addEventListener('focusout', hideTooltip)

  rail.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-rail-emit]'
    )
    if (!btn) return
    hideTooltip()
    const name = btn.dataset.railEmit
    if (!name) return
    btn.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        detail: { trigger: btn }
      })
    )
  })

  document.addEventListener('keydown', (e) => {
    if (!e.altKey || e.metaKey || e.ctrlKey) return
    const href = SHORTCUT_ROUTES[e.key]
    if (!href) return
    e.preventDefault()
    navigateTo(href)
  })

  const nav = (window as unknown as { navigation?: EventTarget })
    .navigation
  if (nav)
    nav.addEventListener('navigatesuccess', () =>
      syncRailActive(location.pathname)
    )
  window.addEventListener('popstate', () =>
    syncRailActive(location.pathname)
  )

  syncRailActive(location.pathname)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initRail)
} else {
  initRail()
}
