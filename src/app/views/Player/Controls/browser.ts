import {
  getAudio,
  getTrackIdx,
  loadTrack,
  syncPlaybackUI,
  togglePlayState
} from '../audio.ts'
import { formatTime } from '../tracks.ts'

export function prevTrack(): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  if (audio.currentTime > 3) {
    audio.currentTime = 0
  } else {
    loadTrack(getTrackIdx(audio) - 1, true)
  }
}

export function nextTrack(): void {
  const audio = getAudio()
  if (audio) {
    loadTrack(getTrackIdx(audio) + 1, true)
  }
}

export function togglePlayback(): void {
  const audio = getAudio()
  if (audio) {
    togglePlayState(audio)
  }
}

export function previewSeek(event: Event): void {
  const pointer = event as PointerEvent
  const seekWrap = event.currentTarget
  const audio = getAudio()
  const seekTip = document.getElementById('player-seek-tip')

  if (
    !(seekWrap instanceof HTMLElement) ||
    !audio ||
    !seekTip ||
    !Number.isFinite(audio.duration) ||
    audio.duration <= 0
  ) {
    return
  }

  const rect = seekWrap.getBoundingClientRect()
  if (rect.width <= 0) {
    return
  }

  const pct = Math.max(
    0,
    Math.min(1, (pointer.clientX - rect.left) / rect.width)
  )
  seekTip.hidden = false
  seekTip.style.left = `${rect.left + pct * rect.width}px`
  seekTip.style.top = `${rect.top - 6}px`
  seekTip.textContent = formatTime(pct * audio.duration)
}

export function scrubSeek(event: Event): void {
  const audio = getAudio()
  if (!(event.currentTarget instanceof HTMLInputElement) || !audio) {
    return
  }

  const pct = Number(event.currentTarget.value) / 1000
  if (!Number.isFinite(pct)) {
    return
  }

  audio.dataset.seeking = 'true'
  const seekFill = document.getElementById('player-seek-fill')
  const curEl = document.getElementById('player-cur')

  if (seekFill) {
    seekFill.style.width = `${pct * 100}%`
  }

  if (curEl && Number.isFinite(audio.duration)) {
    curEl.textContent = formatTime(pct * audio.duration)
  }
}

export function commitSeek(event: Event): void {
  const audio = getAudio()
  if (!(event.currentTarget instanceof HTMLInputElement) || !audio) {
    return
  }

  const pct = Number(event.currentTarget.value) / 1000
  if (Number.isFinite(pct) && Number.isFinite(audio.duration)) {
    audio.currentTime = pct * audio.duration
  }

  delete audio.dataset.seeking
  syncPlaybackUI(audio)
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')
  if (seekTip) {
    seekTip.hidden = true
  }
}
