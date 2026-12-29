import {
  commitPlayerSeek,
  nextPlayerTrack,
  prevPlayerTrack,
  previewPlayerSeek,
  scrubPlayerSeek,
  togglePlayer
} from '../browser.ts'

export function prevTrack(): void {
  prevPlayerTrack()
}

export function nextTrack(): void {
  nextPlayerTrack()
}

export function togglePlayback(): void {
  togglePlayer()
}

export function previewSeek(event: Event): void {
  const pointer = event as PointerEvent
  const seekWrap = event.currentTarget
  if (!(seekWrap instanceof HTMLElement)) {
    return
  }

  const rect = seekWrap.getBoundingClientRect()
  previewPlayerSeek({
    clientX: pointer.clientX,
    left: rect.left,
    top: rect.top,
    width: rect.width
  })
}

export function scrubSeek(event: Event): void {
  if (event.currentTarget instanceof HTMLInputElement) {
    scrubPlayerSeek(Number(event.currentTarget.value) / 1000)
  }
}

export function commitSeek(event: Event): void {
  if (event.currentTarget instanceof HTMLInputElement) {
    commitPlayerSeek(Number(event.currentTarget.value) / 1000)
  }
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')
  if (seekTip) {
    seekTip.hidden = true
  }
}
