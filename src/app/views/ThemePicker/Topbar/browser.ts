type ModeFilter = 'all' | 'dark' | 'light'

function getGallery(): HTMLElement | null {
  return document.getElementById('themes-gallery')
}

function getSearchQuery(): string {
  const input = document.getElementById(
    'themes-search'
  ) as HTMLInputElement | null

  return (input?.value || '').trim().toLowerCase()
}

function getModeFilter(): ModeFilter {
  const checked = document.querySelector<HTMLInputElement>(
    'input[name="themes-mode"]:checked'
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

  for (const card of group.querySelectorAll<HTMLElement>('[data-mode]')) {
    const modeOk =
      modeFilter === 'all' || card.dataset.mode === modeFilter
    const haystack = card.dataset.search ?? ''
    const match = modeOk && (!query || haystack.includes(query))

    card.hidden = !match

    if (match) {
      visible += 1
    }
  }

  group.toggleAttribute('hidden', visible === 0)

  return visible
}

export function filterThemes(): void {
  const gallery = getGallery()

  if (!gallery) {
    return
  }

  const modeFilter = getModeFilter()
  const query = getSearchQuery()

  filterGroup(
    gallery.querySelector<HTMLElement>('[data-group="fav"]'),
    modeFilter,
    query
  )

  const darkCount = filterGroup(
    gallery.querySelector<HTMLElement>('[data-group="dark"]'),
    modeFilter,
    query
  )
  const lightCount = filterGroup(
    gallery.querySelector<HTMLElement>('[data-group="light"]'),
    modeFilter,
    query
  )
  const emptyEl = gallery.querySelector<HTMLElement>(
    '[data-empty="true"]'
  )

  if (emptyEl) {
    emptyEl.hidden = darkCount + lightCount > 0
  }
}

export function setupTopbar(event: Event): () => void {
  const input = event.target as HTMLInputElement
  const controller = new AbortController()

  document.addEventListener(
    'keydown',
    (ev) => {
      const tag = (ev.target as HTMLElement | null)?.tagName || ''
      const typing =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

      if (
        !typing &&
        !ev.metaKey &&
        !ev.ctrlKey &&
        !ev.altKey &&
        ev.key === '/'
      ) {
        if (input.isConnected) {
          ev.preventDefault()
          input.focus()
        }
      }
    },
    { signal: controller.signal }
  )

  return () => controller.abort()
}
