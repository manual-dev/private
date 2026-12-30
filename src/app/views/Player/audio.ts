import {
  DEFAULT_TRACKS,
  formatTime,
  wrapTrackIndex
} from './tracks.ts'
import { showShellToast } from '../Shell/browser.ts'

import type { PlayerTrack } from './tracks.ts'

const STORAGE_KEY = 'tempo_player_v1'

export interface SavedPlayerState {
  trackIdx: number
  volume: number
  muted: boolean
}

export function getAudio(): HTMLAudioElement | null {
  const el = document.getElementById('player-audio')
  return el instanceof HTMLAudioElement ? el : null
}

export function getTrackIdx(audio: HTMLAudioElement): number {
  return wrapTrackIndex(Number(audio.dataset.trackIdx ?? '0') || 0)
}

export function readSavedState(): SavedPlayerState {
  const fallback: SavedPlayerState = {
    trackIdx: 0,
    volume: 0.8,
    muted: false
  }

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? 'null'
    )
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

export function saveState(audio: HTMLAudioElement): void {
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

export function syncTrackMetadata(track: PlayerTrack): void {
  const titleEl = document.getElementById('player-title')
  const artistEl = document.getElementById('player-artist')
  const coverEl = document.getElementById('player-cover')

  if (titleEl) {
    titleEl.textContent = track.title
  }

  if (artistEl) {
    artistEl.textContent = track.artist
  }

  if (
    coverEl instanceof HTMLImageElement &&
    coverEl.src !== track.cover
  ) {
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

export function syncPlaybackUI(audio: HTMLAudioElement): void {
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
    const pct = hasDur
      ? (audio.currentTime / audio.duration) * 100
      : 0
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

export function playAudio(audio: HTMLAudioElement): void {
  audio.play().catch(() => {
    syncPlaybackUI(audio)
    showShellToast('Stream blocked — check network')
  })
}

export function loadCustomTrack(
  track: PlayerTrack,
  autoPlay: boolean
): void {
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

export function loadTrack(idx: number, autoPlay: boolean): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  const nextIdx = wrapTrackIndex(idx)
  audio.dataset.trackIdx = String(nextIdx)
  saveState(audio)
  loadCustomTrack(DEFAULT_TRACKS[nextIdx], autoPlay)
}

export function togglePlayState(audio: HTMLAudioElement): void {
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
