import { pickPlayerTrack } from '../browser.ts'

export function pickTrack(event: Event): void {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-track-idx]'
  )

  if (!btn) {
    return
  }

  pickPlayerTrack(Number(btn.dataset.trackIdx))
}
