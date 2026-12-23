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

  panel.addEventListener('toggle', (e) => {
    if ((e as ToggleEvent).newState === 'open') {
      applyFilters(panel, getModeFilter(panel), getSearchQuery(search))
      search?.focus()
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
