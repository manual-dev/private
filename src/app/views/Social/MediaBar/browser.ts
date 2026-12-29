export function selectMediaView(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const mode = btn?.dataset.mediaView === 'grid' ? 'grid' : 'stream'

  for (const el of document.querySelectorAll<HTMLButtonElement>(
    '[data-media-view]'
  )) {
    const active = el.dataset.mediaView === mode
    el.dataset.active = String(active)
    el.setAttribute('aria-pressed', String(active))
  }

  const grid = document.getElementById('soc-media-grid')
  const feed = document.getElementById('soc-feed')

  if (grid) {
    grid.hidden = mode !== 'grid'
  }
  if (feed) {
    feed.hidden = mode === 'grid'
  }
}
