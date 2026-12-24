import * as css from './style.css'

type ModeFilter = 'all' | 'dark' | 'light'

const UI_OPEN_KEY = 'themePickerOpen'
const UI_SCROLL_KEY = 'themePickerScroll'
const SCROLL_SAVE_DELAY_MS = 100

let restoring = false
let scrollTimer: ReturnType<typeof setTimeout> | undefined

function getPanel(): HTMLElement | null {
  return document.getElementById('tp-panel')
}

function getSearchQuery(panel: HTMLElement): string {
  const search = panel.querySelector<HTMLInputElement>(
    `.${css.search}`
  )

  return (search?.value || '').trim().toLowerCase()
}

function getModeFilter(panel: HTMLElement): ModeFilter {
  const checked = panel.querySelector<HTMLInputElement>(
    'input[name="tp-mode"]:checked'
  )

  return (checked?.value as ModeFilter | undefined) ?? 'all'
}

function filterGroup(
  group: HTMLElement | null,
  modeFilter: ModeFilter,
  query: string
): number {
  if (!group) {
    return 0
  }

  let visible = 0

  for (const item of group.querySelectorAll<HTMLElement>(
    `.${css.item}`
  )) {
    const modeOk =
      modeFilter === 'all' || item.dataset.mode === modeFilter
    const name = item.textContent?.toLowerCase() ?? ''
    const match = modeOk && (!query || name.includes(query))

    item.hidden = !match

    if (match) {
      visible++
    }
  }

  group.toggleAttribute('hidden', visible === 0)

  return visible
}

function applyFilters(panel: HTMLElement): void {
  const modeFilter = getModeFilter(panel)
  const query = getSearchQuery(panel)

  filterGroup(
    panel.querySelector<HTMLElement>('[data-group="fav"]'),
    modeFilter,
    query
  )

  const darkCount = filterGroup(
    panel.querySelector<HTMLElement>('[data-group="dark"]'),
    modeFilter,
    query
  )
  const lightCount = filterGroup(
    panel.querySelector<HTMLElement>('[data-group="light"]'),
    modeFilter,
    query
  )
  const emptyEl = panel.querySelector<HTMLElement>(
    '[data-empty="true"]'
  )

  if (emptyEl) {
    emptyEl.hidden = darkCount + lightCount > 0
  }
}

function readSavedScroll(): number {
  const saved = window.UI_COOKIE.get(UI_SCROLL_KEY)

  return typeof saved === 'number' &&
    Number.isFinite(saved) &&
    saved > 0
    ? Math.round(saved)
    : 0
}

function saveScrollPosition(scrollEl: HTMLElement | null): void {
  if (!scrollEl) {
    return
  }

  const top = Math.max(0, Math.round(scrollEl.scrollTop))

  if (top > 0) {
    window.UI_COOKIE.set(UI_SCROLL_KEY, top)
  } else {
    window.UI_COOKIE.remove(UI_SCROLL_KEY)
  }
}

function restoreScrollPosition(scrollEl: HTMLElement | null): void {
  if (!scrollEl) {
    return
  }

  const top = readSavedScroll()

  if (top > 0) {
    scrollEl.scrollTo({ top, behavior: 'instant' })
  }
}

export function syncPanelToggle(event: Event): void {
  const panel = event.currentTarget as HTMLElement
  const search = panel.querySelector<HTMLInputElement>(
    `.${css.search}`
  )
  const scrollEl = panel.querySelector<HTMLElement>(`.${css.scroll}`)
  const isOpen = (event as ToggleEvent).newState === 'open'

  clearTimeout(scrollTimer)
  scrollTimer = undefined

  if (restoring) {
    restoring = false

    if (isOpen) {
      panel.setAttribute('data-open', '')
      applyFilters(panel)
      restoreScrollPosition(scrollEl)
    }

    return
  }

  if (isOpen) {
    window.UI_COOKIE.set(UI_OPEN_KEY, true)
    panel.setAttribute('data-open', '')
    applyFilters(panel)
    scrollEl?.scrollTo({ top: 0, behavior: 'instant' })
    search?.focus()
  } else {
    window.UI_COOKIE.remove(UI_OPEN_KEY, UI_SCROLL_KEY)
    panel.removeAttribute('data-open')
  }
}

export function filterThemes(): void {
  const panel = getPanel()

  if (panel) {
    applyFilters(panel)
  }
}

export function scheduleScrollSave(event: Event): void {
  const panel = getPanel()
  const scrollEl = event.currentTarget as HTMLElement

  if (!panel?.matches(':popover-open')) {
    return
  }

  clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => {
    scrollTimer = undefined

    if (panel.matches(':popover-open')) {
      saveScrollPosition(scrollEl)
    }
  }, SCROLL_SAVE_DELAY_MS)
}

export function persistScrollNow(event: Event): void {
  const panel = getPanel()

  if (!panel?.matches(':popover-open')) {
    return
  }

  clearTimeout(scrollTimer)
  scrollTimer = undefined
  saveScrollPosition(event.currentTarget as HTMLElement)
}

const initialPanel = getPanel()

if (
  initialPanel?.hasAttribute('data-open') &&
  !initialPanel.matches(':popover-open')
) {
  restoring = true
  initialPanel.showPopover()
}

window.addEventListener('pagehide', () => {
  const panel = getPanel()

  if (panel?.matches(':popover-open')) {
    clearTimeout(scrollTimer)
    scrollTimer = undefined
    saveScrollPosition(
      panel.querySelector<HTMLElement>(`.${css.scroll}`)
    )
  }
})

window.navigation?.addEventListener('navigatesuccess', () => {
  const panel = getPanel()

  if (panel?.matches(':popover-open')) {
    applyFilters(panel)
  }
})

document.addEventListener('keydown', (event) => {
  const tag = (event.target as HTMLElement | null)?.tagName || ''
  const typing =
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

  if (
    !typing &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    event.key.toLowerCase() === 't'
  ) {
    event.preventDefault()
    getPanel()?.togglePopover()
  }
})
