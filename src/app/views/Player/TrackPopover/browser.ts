import { closePopover, getRuntime, loadTrack } from '../browser.ts'

export function pickTrack(event: Event): void {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-track-idx]'
  )

  if (!btn) {
    return
  }

  loadTrack(getRuntime(), Number(btn.dataset.trackIdx), true)
  closePopover()
}
