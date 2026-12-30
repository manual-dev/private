function activateAsideTab(tab: 'event' | 'going'): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '[data-aside-tab]'
  )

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

export function openLightbox(ev: Event): void {
  const lbBtn = ev.currentTarget as HTMLElement | null
  if (!lbBtn) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('events:open-lightbox', {
      detail: {
        src: lbBtn.dataset.lightboxSrc ?? '',
        cap: lbBtn.dataset.lightboxCap ?? ''
      }
    })
  )
}

export function selectAsideTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!btn) {
    return
  }

  activateAsideTab(
    btn.dataset.asideTab === 'going' ? 'going' : 'event'
  )
}

export function setupAside(): () => void {
  const onOpenGoing = () => activateAsideTab('going')
  document.addEventListener('events:open-going-tab', onOpenGoing)
  return () => {
    document.removeEventListener('events:open-going-tab', onOpenGoing)
  }
}
