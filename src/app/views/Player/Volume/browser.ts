import { setPlayerVolume, togglePlayerMute } from '../browser.ts'

export function toggleMute(): void {
  togglePlayerMute()
}

export function setVolume(event: Event): void {
  if (event.currentTarget instanceof HTMLInputElement) {
    setPlayerVolume(Number(event.currentTarget.value) / 100)
  }
}
