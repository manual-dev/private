type ModeFilter = 'all' | 'dark' | 'light'

function getSearchQuery(search: HTMLInputElement | null): string {
  return (search?.value || '').trim().toLowerCase()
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

  for (const item of group.querySelectorAll<HTMLElement>('.tp-item')) {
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

function applyFilters(
  panel: HTMLElement,
  modeFilter: ModeFilter,
  query: string
): void {
  filterGroup(
    panel.querySelector<HTMLElement>('#tp-fav-group'),
    modeFilter,
    query
  )

  const darkCount = filterGroup(
    panel.querySelector<HTMLElement>('#tp-dark-group'),
    modeFilter,
    query
  )
  const lightCount = filterGroup(
    panel.querySelector<HTMLElement>('#tp-light-group'),
    modeFilter,
    query
  )
  const emptyEl = panel.querySelector<HTMLElement>('#tp-empty')

  if (emptyEl) {
    emptyEl.hidden = darkCount + lightCount > 0
  }
}

function getModeFilter(panel: HTMLElement): ModeFilter {
  const checked = panel.querySelector<HTMLInputElement>(
    'input[name="tp-mode"]:checked'
  )

  return (checked?.value as ModeFilter | undefined) ?? 'all'
}

const UI_OPEN_KEY = 'themePickerOpen'
const UI_SCROLL_KEY = 'themePickerScroll'
const SCROLL_SAVE_DELAY_MS = 100

function readSavedScroll(): number {
  const saved = window.UI_COOKIE.get(UI_SCROLL_KEY)

  return typeof saved === 'number' && Number.isFinite(saved) && saved > 0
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

export function initThemePicker(): void {
  const root = document.getElementById('tp-root')
  const panel = document.getElementById('tp-panel')

  if (!root || !panel || root.hasAttribute('data-wired')) {
    return
  }

  root.setAttribute('data-wired', '')

  const search = document.getElementById(
    'tp-search'
  ) as HTMLInputElement | null
  const scrollEl = panel.querySelector<HTMLElement>('.tp-scroll')
  let restoring = false
  let scrollTimer: ReturnType<typeof setTimeout> | undefined

  panel.addEventListener('toggle', (e) => {
    const isOpen = (e as ToggleEvent).newState === 'open'

    clearTimeout(scrollTimer)
    scrollTimer = undefined

    if (restoring) {
      restoring = false

      if (isOpen) {
        panel.setAttribute('data-open', '')
        applyFilters(
          panel,
          getModeFilter(panel),
          getSearchQuery(search)
        )
        restoreScrollPosition(scrollEl)
      }

      return
    }

    if (isOpen) {
      window.UI_COOKIE.set(UI_OPEN_KEY, true)
      panel.setAttribute('data-open', '')
      applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
      scrollEl?.scrollTo({ top: 0, behavior: 'instant' })
      search?.focus()
    } else {
      window.UI_COOKIE.remove(UI_OPEN_KEY, UI_SCROLL_KEY)
      panel.removeAttribute('data-open')
    }
  })

  if (
    panel.hasAttribute('data-open') &&
    !panel.matches(':popover-open')
  ) {
    restoring = true
    panel.showPopover()
  }

  scrollEl?.addEventListener(
    'scroll',
    () => {
      if (!panel.matches(':popover-open')) {
        return
      }

      clearTimeout(scrollTimer)
      scrollTimer = setTimeout(() => {
        scrollTimer = undefined

        if (panel.matches(':popover-open')) {
          saveScrollPosition(scrollEl)
        }
      }, SCROLL_SAVE_DELAY_MS)
    },
    { passive: true }
  )

  scrollEl?.addEventListener(
    'scrollend',
    () => {
      if (!panel.matches(':popover-open')) {
        return
      }

      clearTimeout(scrollTimer)
      scrollTimer = undefined
      saveScrollPosition(scrollEl)
    },
    { passive: true }
  )

  window.addEventListener('pagehide', () => {
    if (panel.matches(':popover-open')) {
      clearTimeout(scrollTimer)
      scrollTimer = undefined
      saveScrollPosition(scrollEl)
    }
  })

  panel.addEventListener('change', (e) => {
    if (
      e.target instanceof HTMLInputElement &&
      e.target.name === 'tp-mode'
    ) {
      applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
    }
  })

  search?.addEventListener('input', () =>
    applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
  )

  window.navigation?.addEventListener('navigatesuccess', () => {
    if (panel.matches(':popover-open')) {
      applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
    }
  })

  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName || ''
    const typing =
      tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

    if (
      !typing &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      e.key.toLowerCase() === 't'
    ) {
      e.preventDefault()
      panel.togglePopover()
    }
  })
}

initThemePicker()
