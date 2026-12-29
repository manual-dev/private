import { setPlayerVolume } from '../browser.ts'

export function setVolume(event: Event): void {
  const volEl = event.currentTarget as HTMLInputElement

  setPlayerVolume(Number(volEl.value) / 100)
}
