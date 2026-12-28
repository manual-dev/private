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

export function togglePlay(): void {
  togglePlayer()
}

export function nextTrack(): void {
  nextPlayerTrack()
}

export function previewSeek(event: Event): void {
  const pointer = event as PointerEvent
  const seekWrap = event.currentTarget as HTMLElement
  const r = seekWrap.getBoundingClientRect()

  previewPlayerSeek({
    clientX: pointer.clientX,
    left: r.left,
    top: r.top,
    width: r.width
  })
}

export function scrubSeek(event: Event): void {
  const seekEl = event.currentTarget as HTMLInputElement

  scrubPlayerSeek(Number(seekEl.value) / 1000)
}

export function commitSeek(event: Event): void {
  const seekEl = event.currentTarget as HTMLInputElement

  commitPlayerSeek(Number(seekEl.value) / 1000)
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')

  if (seekTip) {
    seekTip.hidden = true
  }
}
