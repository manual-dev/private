import { pickPlayerTrack } from '../browser.ts'

export function pickTrack(event: Event): void {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }

  const btn = target.closest<HTMLElement>('[data-track-idx]')
  if (!btn) {
    return
  }

  pickPlayerTrack(Number(btn.dataset.trackIdx))
}
