export function pickTrack(event: Event): void {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-track-idx]'
  )

  if (!btn) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('player:pick-track', {
      detail: { idx: Number(btn.dataset.trackIdx) }
    })
  )
}
