type PaneName = 'sidebar' | 'aside'

function getEls() {
  const win = document.getElementById('window')
  const sidebar = document.getElementById('window-sidebar')
  const aside = document.getElementById('window-aside')
  const body = document.getElementById('window-body')
  const scrim = document.getElementById('window-scrim')
  return { win, sidebar, aside, body, scrim }
}

function isDrawerViewport(pane: PaneName): boolean {
  return pane === 'sidebar'
    ? window.innerWidth <= 820
    : window.innerWidth <= 1080
}

function emitState(): void {
  const { win, sidebar, aside } = getEls()
  if (!win) return
  const drawer =
    sidebar?.dataset.drawer === 'true'
      ? 'sidebar'
      : aside?.dataset.drawer === 'true'
        ? 'aside'
        : null
  win.dispatchEvent(
    new CustomEvent('window:change', {
      bubbles: true,
      detail: {
        sidebarCollapsed: win.dataset.sidebarCollapsed === 'true',
        asideCollapsed: win.dataset.asideCollapsed === 'true',
        zen: win.dataset.zen === 'true',
        drawer
      }
    })
  )
}

export function closeWindowDrawers(): void {
  const { sidebar, aside, scrim } = getEls()
  if (sidebar) delete sidebar.dataset.drawer
  if (aside) delete aside.dataset.drawer
  if (scrim) scrim.hidden = true
  emitState()
}

export function openWindowDrawer(pane: PaneName): void {
  const { sidebar, aside, scrim } = getEls()
  const target = pane === 'sidebar' ? sidebar : aside
  const other = pane === 'sidebar' ? aside : sidebar
  if (!target || !isDrawerViewport(pane)) return
  if (other) delete other.dataset.drawer
  target.dataset.drawer = 'true'
  if (scrim) scrim.hidden = false
  emitState()
}

export function toggleWindowPane(
  pane: PaneName,
  force?: boolean
): void {
  const { win, sidebar, aside } = getEls()
  if (!win) return
  const el = pane === 'sidebar' ? sidebar : aside
  if (!el) return

  if (isDrawerViewport(pane)) {
    const isOpen = el.dataset.drawer === 'true'
    const nextOpen = typeof force === 'boolean' ? force : !isOpen
    if (nextOpen) openWindowDrawer(pane)
    else closeWindowDrawers()
    return
  }

  const key =
    pane === 'sidebar' ? 'sidebarCollapsed' : 'asideCollapsed'
  const isCollapsed = win.dataset[key] === 'true'
  const nextCollapsed =
    typeof force === 'boolean' ? !force : !isCollapsed
  win.dataset[key] = String(nextCollapsed)
  if (!nextCollapsed && win.dataset.zen === 'true')
    win.dataset.zen = 'false'
  emitState()
}

export function openWindowSidebar(): void {
  openWindowDrawer('sidebar')
}

export function openWindowAside(): void {
  openWindowDrawer('aside')
}

export function toggleWindowSidebar(): void {
  toggleWindowPane('sidebar')
}

export function toggleWindowAside(): void {
  toggleWindowPane('aside')
}

export function scrollWindowTop(): void {
  const { body } = getEls()
  body?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

export function toggleWindowZen(force?: boolean | Event): void {
  const { win } = getEls()
  if (!win) return
  const next =
    typeof force === 'boolean' ? force : win.dataset.zen !== 'true'
  win.dataset.zen = String(next)
  if (next) closeWindowDrawers()
  else emitState()
}

export function initWindow(): void {
  const { win, body } = getEls()
  if (!win || win.dataset.windowWired === 'true') return
  win.dataset.windowWired = 'true'

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null
    if (!target) return

    const openEl = target.closest<HTMLElement>('[data-window-open]')
    if (openEl) {
      const pane = openEl.dataset.windowOpen
      if (pane === 'sidebar' || pane === 'aside')
        openWindowDrawer(pane)
      return
    }

    const toggleEl = target.closest<HTMLElement>(
      '[data-window-toggle]'
    )
    if (toggleEl) {
      const kind = toggleEl.dataset.windowToggle
      if (kind === 'sidebar' || kind === 'aside')
        toggleWindowPane(kind)
      else if (kind === 'zen') toggleWindowZen()
      return
    }

    if (target.closest('[data-window-close]')) closeWindowDrawers()
  })

  document.addEventListener('window:toggle-sidebar', (e) => {
    const open = (e as CustomEvent<{ open?: boolean }>).detail?.open
    toggleWindowPane('sidebar', open)
  })

  document.addEventListener('window:toggle-aside', (e) => {
    const open = (e as CustomEvent<{ open?: boolean }>).detail?.open
    toggleWindowPane('aside', open)
  })

  document.addEventListener('window:toggle-zen', (e) => {
    const zen = (e as CustomEvent<{ zen?: boolean }>).detail?.zen
    toggleWindowZen(zen)
  })

  document.addEventListener(
    'window:close-drawers',
    closeWindowDrawers
  )

  document.addEventListener('window:scroll-top', () => {
    body?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  })

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    const { sidebar, aside } = getEls()
    if (
      sidebar?.dataset.drawer === 'true' ||
      aside?.dataset.drawer === 'true'
    ) {
      closeWindowDrawers()
    }
  })

  window.addEventListener(
    'resize',
    () => {
      const { sidebar, aside } = getEls()
      if (
        sidebar?.dataset.drawer === 'true' &&
        window.innerWidth > 820
      )
        closeWindowDrawers()
      if (
        aside?.dataset.drawer === 'true' &&
        window.innerWidth > 1080
      )
        closeWindowDrawers()
    },
    { passive: true }
  )

  const nav = (window as unknown as { navigation?: EventTarget })
    .navigation
  if (nav) nav.addEventListener('navigatesuccess', closeWindowDrawers)
  window.addEventListener('popstate', closeWindowDrawers)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWindow)
} else {
  initWindow()
}
