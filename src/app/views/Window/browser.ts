type PaneName = 'sidebar' | 'aside'
type AsideLayout = 'side' | 'below'

const SIDEBAR_BP = 820
const ASIDE_BP = 1080
const PHONE_BP = 560
const DISMISS_DRAG_PX = 84

let lastOpenedBy: PaneName | null = null

function getEls() {
  const win = document.getElementById('window')
  const sidebar = document.getElementById('window-sidebar')
  const aside = document.getElementById('window-aside')
  const body = document.getElementById('window-body')
  const scrim = document.getElementById('window-scrim')
  const sidebarToggle = document.getElementById(
    'window-sidebar-toggle'
  )
  const asideToggle = document.getElementById('window-aside-toggle')
  return {
    win,
    sidebar,
    aside,
    body,
    scrim,
    sidebarToggle,
    asideToggle
  }
}

function isDrawerViewport(pane: PaneName): boolean {
  return pane === 'sidebar'
    ? window.innerWidth <= SIDEBAR_BP
    : window.innerWidth <= ASIDE_BP
}

function isPaneOpen(pane: PaneName): boolean {
  const { win, sidebar, aside } = getEls()
  if (!win) return false
  const el = pane === 'sidebar' ? sidebar : aside
  if (!el) return false
  if (isDrawerViewport(pane)) {
    return el.dataset.drawer === 'true'
  }
  if (win.dataset.zen === 'true') return false
  const key =
    pane === 'sidebar' ? 'sidebarCollapsed' : 'asideCollapsed'
  return win.dataset[key] !== 'true'
}

function syncToggles(): void {
  const { sidebarToggle, asideToggle } = getEls()
  if (sidebarToggle) {
    const open = isPaneOpen('sidebar')
    sidebarToggle.setAttribute('aria-expanded', String(open))
    sidebarToggle.dataset.open = String(open)
  }
  if (asideToggle) {
    const open = isPaneOpen('aside')
    asideToggle.setAttribute('aria-expanded', String(open))
    asideToggle.dataset.open = String(open)
  }
}

function emitState(): void {
  const { win, sidebar, aside } = getEls()
  if (!win) return
  syncToggles()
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
        asideLayout: (win.dataset.asideLayout || 'side') as AsideLayout,
        zen: win.dataset.zen === 'true',
        drawer
      }
    })
  )
}

export function closeWindowDrawers(): void {
  const { sidebar, aside, scrim, sidebarToggle, asideToggle } =
    getEls()
  const hadDrawer =
    sidebar?.dataset.drawer === 'true' ||
    aside?.dataset.drawer === 'true'
  if (sidebar) delete sidebar.dataset.drawer
  if (aside) {
    delete aside.dataset.drawer
    delete aside.dataset.dragging
    aside.style.transform = ''
  }
  if (scrim) scrim.hidden = true
  emitState()
  if (hadDrawer && lastOpenedBy) {
    const btn =
      lastOpenedBy === 'sidebar' ? sidebarToggle : asideToggle
    btn?.focus({ preventScroll: true })
    lastOpenedBy = null
  }
}

export function openWindowDrawer(pane: PaneName): void {
  const { sidebar, aside, scrim } = getEls()
  const target = pane === 'sidebar' ? sidebar : aside
  const other = pane === 'sidebar' ? aside : sidebar
  if (!target || !isDrawerViewport(pane)) return
  if (other) delete other.dataset.drawer
  target.dataset.drawer = 'true'
  if (scrim) scrim.hidden = false
  lastOpenedBy = pane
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
  if (!nextCollapsed && win.dataset.zen === 'true') {
    win.dataset.zen = 'false'
  }
  emitState()
}

export function openWindowSidebar(): void {
  toggleWindowPane('sidebar', true)
}

export function openWindowAside(): void {
  toggleWindowPane('aside', true)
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

export function setWindowAsideLayout(layout: AsideLayout): void {
  const { win } = getEls()
  if (!win) return
  win.dataset.asideLayout = layout
  emitState()
}

function wireSheetDrag(): void {
  let startY = 0
  let currentY = 0
  let active = false

  document.addEventListener(
    'touchstart',
    (e) => {
      if (window.innerWidth > PHONE_BP) return
      const target = e.target as HTMLElement | null
      if (!target?.closest('[data-sheet-handle="aside"]')) return
      const { aside } = getEls()
      if (!aside || aside.dataset.drawer !== 'true') return
      startY = e.touches[0]?.clientY ?? 0
      currentY = 0
      active = true
      aside.dataset.dragging = 'true'
    },
    { passive: true }
  )

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!active) return
      const { aside } = getEls()
      if (!aside) return
      const dy = Math.max(0, (e.touches[0]?.clientY ?? startY) - startY)
      currentY = dy
      aside.style.transform = `translate3d(0, ${dy}px, 0)`
    },
    { passive: true }
  )

  const finish = () => {
    if (!active) return
    active = false
    const { aside } = getEls()
    if (!aside) return
    delete aside.dataset.dragging
    if (currentY >= DISMISS_DRAG_PX) {
      closeWindowDrawers()
    } else {
      aside.style.transform = ''
    }
  }

  document.addEventListener('touchend', finish, { passive: true })
  document.addEventListener('touchcancel', finish, { passive: true })
}

const WINDOW_GLOBAL_KEY = '__windowChromeWired__'

export function initWindow(): void {
  syncToggles()
  const g = window as unknown as Record<string, boolean>
  if (g[WINDOW_GLOBAL_KEY]) return
  g[WINDOW_GLOBAL_KEY] = true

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

  document.addEventListener('window:set-aside-layout', (e) => {
    const layout = (e as CustomEvent<{ layout?: AsideLayout }>).detail
      ?.layout
    if (layout === 'side' || layout === 'below') {
      setWindowAsideLayout(layout)
    }
  })

  document.addEventListener(
    'window:close-drawers',
    closeWindowDrawers
  )

  document.addEventListener('window:scroll-top', () => {
    const { body } = getEls()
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
        window.innerWidth > SIDEBAR_BP
      ) {
        closeWindowDrawers()
        return
      }
      if (
        aside?.dataset.drawer === 'true' &&
        window.innerWidth > ASIDE_BP
      ) {
        closeWindowDrawers()
        return
      }
      syncToggles()
    },
    { passive: true }
  )

  wireSheetDrag()

  const nav = (window as unknown as { navigation?: EventTarget })
    .navigation
  if (nav) {
    nav.addEventListener('navigatesuccess', () => {
      closeWindowDrawers()
      syncToggles()
    })
  }
  window.addEventListener('popstate', () => {
    closeWindowDrawers()
    syncToggles()
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWindow)
} else {
  initWindow()
}
