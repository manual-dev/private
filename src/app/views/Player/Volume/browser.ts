import { getAudio, saveState } from '../audio.ts'

export function syncVolumeUI(audio: HTMLAudioElement): void {
  const muteBtn = document.getElementById('player-mute')
  const volEl = document.getElementById('player-vol')
  const volFill = document.getElementById('player-vol-fill')
  const volPct = audio.muted ? 0 : Math.round(audio.volume * 100)

  muteBtn?.setAttribute('aria-pressed', String(audio.muted))

  if (volEl instanceof HTMLInputElement) {
    volEl.value = String(Math.round(audio.volume * 100))
  }

  if (volFill) {
    volFill.style.width = `${volPct}%`
  }
}

export function toggleMute(): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  audio.muted = !audio.muted
  saveState(audio)
  syncVolumeUI(audio)
}

export function setVolume(event: Event): void {
  const audio = getAudio()
  if (!(event.currentTarget instanceof HTMLInputElement) || !audio) {
    return
  }

  const volume = Number(event.currentTarget.value) / 100
  if (!Number.isFinite(volume)) {
    return
  }

  const clamped = Math.max(0, Math.min(1, volume))
  audio.volume = clamped
  audio.muted = clamped === 0
  saveState(audio)
  syncVolumeUI(audio)
}
