import {
  fmtSec,
  getRuntime,
  loadTrack,
  togglePlayState
} from '../browser.ts'

export function prevTrack(): void {
  const rt = getRuntime()

  if (rt.audio.currentTime > 3) {
    rt.audio.currentTime = 0
  } else {
    loadTrack(rt, rt.trackIdx - 1, true)
  }
}

export function togglePlay(): void {
  togglePlayState(getRuntime())
}

export function nextTrack(): void {
  const rt = getRuntime()

  loadTrack(rt, rt.trackIdx + 1, true)
}

export function previewSeek(event: Event): void {
  const rt = getRuntime()
  const pointer = event as PointerEvent
  const seekWrap = event.currentTarget as HTMLElement
  const seekTip = document.getElementById('player-seek-tip')

  if (
    !seekTip ||
    !Number.isFinite(rt.audio.duration) ||
    rt.audio.duration <= 0
  ) {
    return
  }

  const r = seekWrap.getBoundingClientRect()
  const pct = Math.max(
    0,
    Math.min(1, (pointer.clientX - r.left) / r.width)
  )

  seekTip.hidden = false
  seekTip.style.left = `${r.left + pct * r.width}px`
  seekTip.style.top = `${r.top - 6}px`
  seekTip.textContent = fmtSec(pct * rt.audio.duration)
}

export function scrubSeek(event: Event): void {
  const rt = getRuntime()
  const seekEl = event.currentTarget as HTMLInputElement
  const seekFill = document.getElementById('player-seek-fill')
  const curEl = document.getElementById('player-cur')
  const pct = Number(seekEl.value) / 1000

  rt.seeking = true

  if (seekFill) {
    seekFill.style.width = `${pct * 100}%`
  }

  if (curEl && Number.isFinite(rt.audio.duration)) {
    curEl.textContent = fmtSec(pct * rt.audio.duration)
  }
}

export function commitSeek(event: Event): void {
  const rt = getRuntime()
  const seekEl = event.currentTarget as HTMLInputElement

  if (Number.isFinite(rt.audio.duration)) {
    rt.audio.currentTime =
      (Number(seekEl.value) / 1000) * rt.audio.duration
  }

  rt.seeking = false
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')

  if (seekTip) {
    seekTip.hidden = true
  }
}
