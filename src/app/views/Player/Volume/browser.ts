import {
  getRuntime,
  persist,
  syncUI,
  toggleMute as togglePlayerMute
} from '../browser.ts'

export function toggleMute(): void {
  togglePlayerMute()
}

export function setVolume(event: Event): void {
  const rt = getRuntime()
  const volEl = event.currentTarget as HTMLInputElement
  const v = Number(volEl.value) / 100

  rt.audio.volume = v
  rt.audio.muted = v === 0
  persist(rt)
  syncUI(rt)
}
