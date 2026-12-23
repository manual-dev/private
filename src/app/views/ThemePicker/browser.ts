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

const UI_COOKIE = 'ui'
const UI_OPEN_KEY = 'themePickerOpen'

function readUiCookie(): Record<string, unknown> {
  const match = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${UI_COOKIE}=`))

  if (!match) {
    return {}
  }

  try {
    const raw = match.slice(UI_COOKIE.length + 1)
    const parsed: unknown = JSON.parse(decodeURIComponent(raw))

    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
    ) {
      return parsed as Record<string, unknown>
    }
  } catch {
    return {}
  }

  return {}
}

function setUiFlag(key: string, value: boolean): void {
  const next = readUiCookie()

  if (value) {
    next[key] = true
  } else {
    delete next[key]
  }

  if (Object.keys(next).length === 0) {
    document.cookie = `${UI_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`

    return
  }

  document.cookie = `${UI_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; Path=/; SameSite=Lax`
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
  let restoring = false

  panel.addEventListener('toggle', (e) => {
    const isOpen = (e as ToggleEvent).newState === 'open'

    if (restoring) {
      restoring = false

      if (isOpen) {
        panel.setAttribute('data-open', '')
        applyFilters(
          panel,
          getModeFilter(panel),
          getSearchQuery(search)
        )
      }

      return
    }

    setUiFlag(UI_OPEN_KEY, isOpen)

    if (isOpen) {
      panel.setAttribute('data-open', '')
      applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
      search?.focus()
    } else {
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
