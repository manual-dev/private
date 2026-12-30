import {
  getAudio,
  getTrackIdx,
  loadCustomTrack,
  loadTrack,
  readSavedState,
  syncPlaybackUI,
  syncTrackMetadata,
  togglePlayState
} from './audio.ts'
import {
  closeTrackPopover,
  handlePopoverOutsideClick,
  handlePopoverResize
} from './TrackPopover/browser.ts'
import { DEFAULT_TRACKS } from './tracks.ts'
import { syncVolumeUI, toggleMute } from './Volume/browser.ts'
import { showShellToast } from '../Shell/browser.ts'

import type { PlayerPlayDetail, PlayerTrack } from './tracks.ts'

export type { PlayerPlayDetail, PlayerTrack }

export function playPlayer(detail: PlayerPlayDetail = {}): void {
  const audio = getAudio()
  if (!audio) {
    return
  }

  if (detail.url) {
    loadCustomTrack(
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

  for (const name of [
    'playing',
    'pause',
    'loadedmetadata',
    'timeupdate'
  ]) {
    audio.addEventListener(name, () => syncPlaybackUI(audio), {
      signal
    })
  }

  audio.addEventListener('volumechange', () => syncVolumeUI(audio), {
    signal
  })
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

  document.addEventListener('click', handlePopoverOutsideClick, {
    signal
  })
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        closeTrackPopover()
        return
      }

      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTypingTarget(event.target)
      ) {
        return
      }

      const tag =
        event.target instanceof HTMLElement
          ? event.target.tagName
          : ''

      if (event.key.toLowerCase() === 'm') {
        toggleMute()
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

  window.addEventListener('resize', handlePopoverResize, {
    passive: true,
    signal
  })

  return () => {
    controller.abort()
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
}
