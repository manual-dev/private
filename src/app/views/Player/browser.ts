import {
  DEFAULT_TRACKS,
  formatTime,
  wrapTrackIndex
} from './tracks.ts'
import { showShellToast } from '../Shell/browser.ts'

import type { PlayerPlayDetail, PlayerTrack } from './tracks.ts'

export type { PlayerPlayDetail, PlayerTrack }

const STORAGE_KEY = 'tempo_player_v1'
const POPOVER_MARGIN = 10
const POPOVER_MAX_WIDTH = 284
const MOBILE_BREAKPOINT = 560

interface SavedPlayerState {
  trackIdx: number
  volume: number
  muted: boolean
}

function getAudio(): HTMLAudioElement | null {
  const el = document.getElementById('player-audio')
  return el instanceof HTMLAudioElement ? el : null
}

function getTrackIdx(audio: HTMLAudioElement): number {
  return wrapTrackIndex(Number(audio.dataset.trackIdx ?? '0') || 0)
}

function readSavedState(): SavedPlayerState {
  const fallback: SavedPlayerState = { trackIdx: 0, volume: 0.8, muted: false }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') {
      return fallback
    }

    return {
      trackIdx: Number.isInteger(saved.trackIdx)
        ? wrapTrackIndex(saved.trackIdx)
        : 0,
      volume:
        typeof saved.volume === 'number'
          ? Math.max(0, Math.min(1, saved.volume))
          : 0.8,
      muted: typeof saved.muted === 'boolean' ? saved.muted : false
    }
  } catch {
    return fallback
  }
}

function saveState(audio: HTMLAudioElement): void {
  try {
    const payload: SavedPlayerState = {
      trackIdx: getTrackIdx(audio),
      volume: audio.volume,
      muted: audio.muted
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // WHY: localStorage writes can throw when storage is disabled or full.
  }
}

function syncTrackMetadata(track: PlayerTrack): void {
  const titleEl = document.getElementById('player-title')
  const artistEl = document.getElementById('player-artist')
  const coverEl = document.getElementById('player-cover')

  if (titleEl) {
    titleEl.textContent = track.title
  }

  if (artistEl) {
    artistEl.textContent = track.artist
  }

  if (coverEl instanceof HTMLImageElement && coverEl.src !== track.cover) {
    coverEl.src = track.cover
  }

  for (const btn of document.querySelectorAll<HTMLElement>(
    '#player-track-list [data-track-url]'
  )) {
    if (btn.dataset.trackUrl === track.url) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }
}

function syncPlaybackUI(audio: HTMLAudioElement): void {
  const root = document.getElementById('player')
  if (root) {
    root.dataset.playing = String(!audio.paused && !audio.ended)
  }

  const durEl = document.getElementById('player-dur')
  const hasDur = Number.isFinite(audio.duration) && audio.duration > 0

  if (durEl) {
    durEl.textContent = hasDur ? formatTime(audio.duration) : '--:--'
  }

  if (audio.dataset.seeking !== 'true') {
    const pct = hasDur ? (audio.currentTime / audio.duration) * 100 : 0
    const seekFill = document.getElementById('player-seek-fill')
    const seekEl = document.getElementById('player-seek')
    const curEl = document.getElementById('player-cur')

    if (seekFill) {
      seekFill.style.width = `${pct}%`
    }

    if (seekEl instanceof HTMLInputElement) {
      seekEl.value = String(Math.round(pct * 10))
    }

    if (curEl) {
      curEl.textContent = formatTime(audio.currentTime || 0)
    }
  }
}

function syncVolumeUI(audio: HTMLAudioElement): void {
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

function playAudio(audio: HTMLAudioElement): void {
  audio.play().catch(() => {
    syncPlaybackUI(audio)
    showShellToast('Stream blocked — check network')
  })
}

function loadCustom(track: PlayerTrack, autoPlay: boolean): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  audio.src = track.url
  syncTrackMetadata(track)
  syncPlaybackUI(audio)

  if (autoPlay) {
    playAudio(audio)
  }
}

function loadTrack(idx: number, autoPlay: boolean): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  const nextIdx = wrapTrackIndex(idx)
  audio.dataset.trackIdx = String(nextIdx)
  saveState(audio)
  loadCustom(DEFAULT_TRACKS[nextIdx], autoPlay)
}

function togglePlayState(audio: HTMLAudioElement): void {
  if (!audio.src) {
    loadTrack(getTrackIdx(audio), true)
    return
  }

  if (audio.paused) {
    playAudio(audio)
  } else {
    audio.pause()
  }
}

export function closeTrackPopover(): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')

  if (pop) {
    pop.hidden = true
  }

  trigger?.setAttribute('aria-expanded', 'false')
}

function positionPopover(): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')

  if (!pop || !trigger || window.innerWidth <= MOBILE_BREAKPOINT) {
    if (pop) {
      pop.style.left = ''
      pop.style.bottom = ''
    }
    return
  }

  const rect = trigger.getBoundingClientRect()
  const left = Math.max(
    POPOVER_MARGIN,
    Math.min(window.innerWidth - POPOVER_MAX_WIDTH, rect.left)
  )
  const bottom = Math.max(12, window.innerHeight - rect.top + POPOVER_MARGIN)

  pop.style.left = `${left}px`
  pop.style.bottom = `${bottom}px`
}

export function playPlayer(detail: PlayerPlayDetail = {}): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  if (detail.url) {
    loadCustom(
      {
        url: detail.url,
        title: detail.title || 'Audio',
        artist: detail.artist || 'Tempo',
        cover: detail.cover || DEFAULT_TRACKS[0].cover
      },
      true
    )
    return
  }

  if (typeof detail.track === 'number') {
    loadTrack(detail.track, true)
    return
  }

  togglePlayState(audio)
}

export function togglePlayer(): void {
  const audio = getAudio()
  if (audio) {
    togglePlayState(audio)
  }
}

export function prevPlayerTrack(): void {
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

export function nextPlayerTrack(): void {
  const audio = getAudio()
  if (audio) {
    loadTrack(getTrackIdx(audio) + 1, true)
  }
}

export function togglePlayerMute(): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  audio.muted = !audio.muted
  saveState(audio)
  syncVolumeUI(audio)
}

export function setPlayerVolume(volume: number): void {
  const audio = getAudio()
  if (!audio || !Number.isFinite(volume)) {
    return
  }

  const clamped = Math.max(0, Math.min(1, volume))
  audio.volume = clamped
  audio.muted = clamped === 0
  saveState(audio)
  syncVolumeUI(audio)
}

export function scrubPlayerSeek(pct: number): void {
  const audio = getAudio()
  if (!audio || !Number.isFinite(pct)) {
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

export function commitPlayerSeek(pct: number): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  if (Number.isFinite(pct) && Number.isFinite(audio.duration)) {
    audio.currentTime = pct * audio.duration
  }

  delete audio.dataset.seeking
  syncPlaybackUI(audio)
}

export function previewPlayerSeek(detail: {
  clientX: number
  left: number
  top: number
  width: number
}): void {
  const audio = getAudio()
  const seekTip = document.getElementById('player-seek-tip')

  if (
    !audio ||
    !seekTip ||
    detail.width <= 0 ||
    !Number.isFinite(audio.duration) ||
    audio.duration <= 0
  ) {
    return
  }

  const pct = Math.max(
    0,
    Math.min(1, (detail.clientX - detail.left) / detail.width)
  )
  seekTip.hidden = false
  seekTip.style.left = `${detail.left + pct * detail.width}px`
  seekTip.style.top = `${detail.top - 6}px`
  seekTip.textContent = formatTime(pct * audio.duration)
}

export function pickPlayerTrack(idx: number): void {
  if (!Number.isFinite(idx)) {
    return
  }

  loadTrack(idx, true)
  closeTrackPopover()
}

export function toggleTrackPopover(event: Event): void {
  event.stopPropagation()

  const trigger = event.currentTarget
  const pop = document.getElementById('player-popover')
  if (!(trigger instanceof HTMLElement) || !pop) {
    return
  }

  const willOpen = pop.hidden
  pop.hidden = !willOpen
  trigger.setAttribute('aria-expanded', String(willOpen))

  if (willOpen) {
    positionPopover()
  }
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

export function setupPlayer(): () => void {
  const audio = getAudio()
  if (!audio) {
    return () => {}
  }

  const controller = new AbortController()
  const { signal } = controller
  const saved = readSavedState()

  audio.dataset.trackIdx = String(saved.trackIdx)
  audio.volume = saved.volume
  audio.muted = saved.muted

  syncTrackMetadata(DEFAULT_TRACKS[saved.trackIdx])
  syncPlaybackUI(audio)
  syncVolumeUI(audio)

  for (const name of ['playing', 'pause', 'loadedmetadata', 'timeupdate']) {
    audio.addEventListener(name, () => syncPlaybackUI(audio), { signal })
  }

  audio.addEventListener('volumechange', () => syncVolumeUI(audio), { signal })
  audio.addEventListener(
    'ended',
    () => loadTrack(getTrackIdx(audio) + 1, true),
    { signal }
  )
  audio.addEventListener(
    'error',
    () => {
      syncPlaybackUI(audio)
      showShellToast('Audio stream failed to load')
    },
    { signal }
  )

  document.addEventListener(
    'click',
    (event) => {
      const pop = document.getElementById('player-popover')
      const trigger = document.getElementById('player-track-trigger')
      if (!pop || pop.hidden) {
        return
      }

      const target = event.target
      if (
        target instanceof Node &&
        (pop.contains(target) || trigger?.contains(target))
      ) {
        return
      }

      closeTrackPopover()
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        closeTrackPopover()
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      const tag =
        event.target instanceof HTMLElement ? event.target.tagName : ''

      if (event.key.toLowerCase() === 'm') {
        togglePlayerMute()
      } else if (
        event.code === 'Space' &&
        tag !== 'BUTTON' &&
        tag !== 'A'
      ) {
        event.preventDefault()
        togglePlayState(audio)
      }
    },
    { signal }
  )

  window.addEventListener(
    'resize',
    () => {
      const pop = document.getElementById('player-popover')
      if (pop && !pop.hidden) {
        positionPopover()
      }
    },
    { passive: true, signal }
  )

  return () => {
    controller.abort()
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
}
