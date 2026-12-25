import * as css from './style.css'

type ModeFilter = 'all' | 'dark' | 'light'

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

export function syncPanelToggle(event: Event): void {
  const panel = event.currentTarget as HTMLElement
  const search = panel.querySelector<HTMLInputElement>(
    `.${css.search}`
  )
  const scrollEl = panel.querySelector<HTMLElement>(`.${css.scroll}`)
  const isOpen = (event as ToggleEvent).newState === 'open'

  if (isOpen) {
    panel.setAttribute('data-open', '')
    applyFilters(panel)
    scrollEl?.scrollTo({ top: 0, behavior: 'instant' })
    search?.focus()
  } else {
    panel.removeAttribute('data-open')
  }
}

export function filterThemes(): void {
  const panel = getPanel()

  if (panel) {
    applyFilters(panel)
  }
}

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
