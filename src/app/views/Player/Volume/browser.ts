import {
  setVolume as setPlayerVolume,
  toggleMute as togglePlayerMute
} from '../browser.ts'

export function toggleMute(): void {
  togglePlayerMute()
}

export function setVolume(ev: Event): void {
  setPlayerVolume(ev)
}
