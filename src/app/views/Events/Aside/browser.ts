export function openLightbox(ev: Event): void {
  const lbBtn = ev.currentTarget as HTMLElement | null

  if (!lbBtn) {
    return
  }

  const modal = document.getElementById('ev-lightbox')
  const img = document.getElementById('ev-lb-img')
  const cap = document.getElementById('ev-lb-cap')

  if (img instanceof HTMLImageElement) {
    img.src = lbBtn.dataset.lightboxSrc ?? ''
    img.alt = lbBtn.dataset.lightboxCap ?? ''
  }

  if (cap) {
    cap.textContent = lbBtn.dataset.lightboxCap ?? ''
  }

  if (modal) {
    modal.hidden = false
  }
}

export function selectAsideTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null

  if (!btn) {
    return
  }

  const tab = btn.dataset.asideTab === 'going' ? 'going' : 'event'
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-aside-tab]')

  for (const entry of buttons) {
    const active = entry.dataset.asideTab === tab
    entry.dataset.active = String(active)
    entry.setAttribute('aria-selected', String(active))
  }

  const eventPanel = document.getElementById('ev-panel-event')
  const goingPanel = document.getElementById('ev-panel-going')

  if (eventPanel) {
    eventPanel.hidden = tab !== 'event'
  }

  if (goingPanel) {
    goingPanel.hidden = tab !== 'going'
  }
}
