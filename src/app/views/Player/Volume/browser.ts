import { setPlayerVolume, togglePlayerMute } from '../browser.ts'

export function toggleMute(): void {
  togglePlayerMute()
}

export function setVolume(event: Event): void {
  const volEl = event.currentTarget as HTMLInputElement

  setPlayerVolume(Number(volEl.value) / 100)
}
