import {
  commitSeek as commitPlayerSeek,
  nextTrack as nextPlayerTrack,
  prevTrack as prevPlayerTrack,
  previewSeek as previewPlayerSeek,
  scrubSeek as scrubPlayerSeek,
  togglePlay as togglePlayerPlay
} from '../browser.ts'

export function prevTrack(): void {
  prevPlayerTrack()
}

export function togglePlay(): void {
  togglePlayerPlay()
}

export function nextTrack(): void {
  nextPlayerTrack()
}

export function previewSeek(ev: Event): void {
  previewPlayerSeek(ev)
}

export function scrubSeek(ev: Event): void {
  scrubPlayerSeek(ev)
}

export function commitSeek(ev: Event): void {
  commitPlayerSeek(ev)
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')

  if (seekTip) {
    seekTip.hidden = true
  }
}
