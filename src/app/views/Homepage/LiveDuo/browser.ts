import { playPlayer } from '../../Player/browser.ts'

export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  playPlayer({ track: Number(btn.dataset.homePlay) || 0 })
}
