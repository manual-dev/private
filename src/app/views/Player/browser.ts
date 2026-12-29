import { showShellToast } from '../Shell/browser.ts'
import * as popoverCss from './TrackPopover/style.css'

export interface PlayerTrack {
  title: string
  artist: string
  url: string
  cover: string
}

export interface PlayerPlayDetail {
  track?: number
  url?: string
  title?: string
  artist?: string
  cover?: string
}

const STORAGE_KEY = 'tempo_player_v1'

const DEFAULT_TRACKS: PlayerTrack[] = [
  {
    title: 'Forgive Me',
    artist: 'Eva & Manu',
    url: 'https://archive.org/download/jamendo-092817/01.mp3',
    cover:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    title: 'Forever Blue',
    artist: 'Fabrizio Paterlini & March Rosetta',
    url: 'https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/fabrizio_paterlini_and_march_rosetta_-_forever_blue.mp3',
    cover:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=200&h=200&q=80'
  },
  {
    title: 'Pop',
    artist: 'Pisu',
    url: 'https://archive.org/download/TheBestCreativeCommonsMusicMoments2010/pisu_-_pop.mp3',
    cover:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=200&h=200&q=80'
  }
]

interface PlayerRuntime {
  audio: HTMLAudioElement
  trackIdx: number
  currentMeta: PlayerTrack
  seeking: boolean
}

const playerRuntimes = new WeakMap<HTMLElement, PlayerRuntime>()

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) {
    return '--:--'
  }

  const t = Math.floor(sec)

  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

function getRuntime(): PlayerRuntime | null {
  const root = document.getElementById('player')

  return root ? (playerRuntimes.get(root) ?? null) : null
}

function createRuntime(): PlayerRuntime {
  let trackIdx = 0
  let volume = 0.8
  let muted = false

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || 'null'
    )

    if (saved && typeof saved === 'object') {
      if (Number.isInteger(saved.trackIdx)) {
        trackIdx =
          (saved.trackIdx + DEFAULT_TRACKS.length) %
          DEFAULT_TRACKS.length
      }

      if (typeof saved.volume === 'number') {
        volume = Math.max(0, Math.min(1, saved.volume))
      }

      if (typeof saved.muted === 'boolean') {
        muted = saved.muted
      }
    }
  } catch {
    // WHY: localStorage can be unavailable or contain invalid JSON in restricted contexts.
  }

  const audio = new Audio()

  audio.preload = 'none'
  audio.volume = volume
  audio.muted = muted

  return {
    audio,
    trackIdx,
    currentMeta: DEFAULT_TRACKS[trackIdx],
    seeking: false
  }
}

function persist(rt: PlayerRuntime): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        trackIdx: rt.trackIdx,
        volume: rt.audio.volume,
        muted: rt.audio.muted
      })
    )
  } catch {
    // WHY: localStorage writes can throw when storage is disabled or full.
  }
}

function syncUI(rt: PlayerRuntime): void {
  const root = document.getElementById('player')

  if (!root) {
    return
  }

  root.dataset.playing = String(!rt.audio.paused && !rt.audio.ended)

  const titleEl = document.getElementById('player-title')
  const artistEl = document.getElementById('player-artist')
  const coverEl = document.getElementById(
    'player-cover'
  ) as HTMLImageElement | null
  const curEl = document.getElementById('player-cur')
  const durEl = document.getElementById('player-dur')
  const seekEl = document.getElementById(
    'player-seek'
  ) as HTMLInputElement | null
  const seekFill = document.getElementById('player-seek-fill')
  const muteBtn = document.getElementById('player-mute')
  const volEl = document.getElementById(
    'player-vol'
  ) as HTMLInputElement | null
  const volFill = document.getElementById('player-vol-fill')

  if (titleEl) {
    titleEl.textContent = rt.currentMeta.title
  }

  if (artistEl) {
    artistEl.textContent = rt.currentMeta.artist
  }

  if (coverEl && coverEl.src !== rt.currentMeta.cover) {
    coverEl.src = rt.currentMeta.cover
  }

  const hasDur =
    Number.isFinite(rt.audio.duration) && rt.audio.duration > 0

  if (durEl) {
    durEl.textContent = hasDur ? fmtSec(rt.audio.duration) : '--:--'
  }

  if (!rt.seeking) {
    const pct = hasDur
      ? (rt.audio.currentTime / rt.audio.duration) * 100
      : 0

    if (seekFill) {
      seekFill.style.width = `${pct}%`
    }

    if (seekEl) {
      seekEl.value = String(Math.round(pct * 10))
    }

    if (curEl) {
      curEl.textContent = fmtSec(rt.audio.currentTime || 0)
    }
  }

  const volPct = rt.audio.muted
    ? 0
    : Math.round(rt.audio.volume * 100)

  muteBtn?.setAttribute('aria-pressed', String(rt.audio.muted))

  if (volEl) {
    volEl.value = String(Math.round(rt.audio.volume * 100))
  }

  if (volFill) {
    volFill.style.width = `${volPct}%`
  }
}

function closePopover(): void {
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

  if (!pop || !trigger || window.innerWidth <= 560) {
    if (pop) {
      pop.style.left = ''
      pop.style.bottom = ''
    }

    return
  }

  const r = trigger.getBoundingClientRect()

  pop.style.left = `${Math.max(10, Math.min(window.innerWidth - 284, r.left))}px`
  pop.style.bottom = `${Math.max(12, window.innerHeight - r.top + 10)}px`
}

function renderTrackList(rt: PlayerRuntime): void {
  const list = document.getElementById('player-track-list')

  if (!list) {
    return
  }

  list.innerHTML = ''
  for (const [i, t] of DEFAULT_TRACKS.entries()) {
    const btn = document.createElement('button')

    btn.type = 'button'
    btn.className = popoverCss.popItem

    if (rt.currentMeta.url === t.url) {
      btn.dataset.active = 'true'
    }

    const img = document.createElement('img')

    img.src = t.cover
    img.alt = ''

    const meta = document.createElement('div')
    const strong = document.createElement('strong')

    strong.textContent = t.title

    const span = document.createElement('span')

    span.textContent = t.artist
    meta.append(strong, span)
    btn.append(img, meta)
    btn.dataset.trackIdx = String(i)
    list.appendChild(btn)
  }
}

function loadCustom(
  runtime: PlayerRuntime,
  meta: PlayerTrack,
  autoPlay: boolean
): void {
  const cur = getRuntime() ?? runtime

  cur.currentMeta = meta
  cur.audio.src = meta.url
  syncUI(cur)
  renderTrackList(cur)

  if (autoPlay) {
    cur.audio.play().catch(() => {
      syncUI(cur)
      showShellToast('Stream blocked — check network')
    })
  }
}

function loadTrack(
  runtime: PlayerRuntime,
  idx: number,
  autoPlay: boolean
): void {
  const cur = getRuntime() ?? runtime

  cur.trackIdx =
    ((idx % DEFAULT_TRACKS.length) + DEFAULT_TRACKS.length) %
    DEFAULT_TRACKS.length
  persist(cur)
  loadCustom(cur, DEFAULT_TRACKS[cur.trackIdx], autoPlay)
}

function togglePlayState(rt: PlayerRuntime): void {
  if (!rt.audio.src) {
    loadCustom(rt, rt.currentMeta, true)

    return
  }

  if (rt.audio.paused) {
    rt.audio.play().catch(() => {
      syncUI(rt)
      showShellToast('Stream blocked — check network')
    })
  } else {
    rt.audio.pause()
  }
}

export function playPlayer(detail: PlayerPlayDetail = {}): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  playPlayerInternal(rt, detail)
}

function playPlayerInternal(
  rt: PlayerRuntime,
  detail: PlayerPlayDetail = {}
): void {
  if (detail.url) {
    loadCustom(
      rt,
      {
        url: detail.url,
        title: detail.title || 'Audio',
        artist: detail.artist || 'Tempo',
        cover: detail.cover || DEFAULT_TRACKS[0].cover
      },
      true
    )
  } else if (typeof detail.track === 'number') {
    loadTrack(rt, detail.track, true)
  } else {
    togglePlayState(rt)
  }
}

export function prevPlayerTrack(): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  if (rt.audio.currentTime > 3) {
    rt.audio.currentTime = 0
  } else {
    loadTrack(rt, rt.trackIdx - 1, true)
  }
}

export function nextPlayerTrack(): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  loadTrack(rt, rt.trackIdx + 1, true)
}

export function togglePlayerMute(): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  toggleMute(rt)
}

export function setPlayerVolume(volume: number): void {
  const rt = getRuntime()

  if (!rt || typeof volume !== 'number') {
    return
  }

  const v = Math.max(0, Math.min(1, volume))
  rt.audio.volume = v
  rt.audio.muted = v === 0
  persist(rt)
  syncUI(rt)
}

export function scrubPlayerSeek(pct: number): void {
  const rt = getRuntime()

  if (!rt || typeof pct !== 'number') {
    return
  }

  const seekFill = document.getElementById('player-seek-fill')
  const curEl = document.getElementById('player-cur')
  rt.seeking = true

  if (seekFill) {
    seekFill.style.width = `${pct * 100}%`
  }

  if (curEl && Number.isFinite(rt.audio.duration)) {
    curEl.textContent = fmtSec(pct * rt.audio.duration)
  }
}

export function commitPlayerSeek(pct: number): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  if (typeof pct === 'number' && Number.isFinite(rt.audio.duration)) {
    rt.audio.currentTime = pct * rt.audio.duration
  }

  rt.seeking = false
}

export function previewPlayerSeek(detail: {
  clientX: number
  left: number
  top: number
  width: number
}): void {
  const rt = getRuntime()
  const seekTip = document.getElementById('player-seek-tip')

  if (
    !rt ||
    detail.width <= 0 ||
    !seekTip ||
    !Number.isFinite(rt.audio.duration) ||
    rt.audio.duration <= 0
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
  seekTip.textContent = fmtSec(pct * rt.audio.duration)
}

export function pickPlayerTrack(idx: number): void {
  const rt = getRuntime()

  if (!rt || !Number.isFinite(idx)) {
    return
  }

  loadTrack(rt, idx, true)
  closePopover()
}

export function togglePlayer(): void {
  const rt = getRuntime()

  if (!rt) {
    return
  }

  togglePlayState(rt)
}

export function toggleTrackPopover(event: Event): void {
  event.stopPropagation()

  const rt = getRuntime()
  const trigger = event.currentTarget as HTMLElement
  const pop = document.getElementById('player-popover')

  if (!rt || !pop) {
    return
  }

  const willOpen = pop.hidden

  pop.hidden = !willOpen
  trigger.setAttribute('aria-expanded', String(willOpen))

  if (willOpen) {
    renderTrackList(rt)
    positionPopover()
  }
}

function toggleMute(runtime: PlayerRuntime): void {
  const cur = getRuntime() ?? runtime

  cur.audio.muted = !cur.audio.muted
  persist(cur)
  syncUI(cur)
}

export function setupPlayer(event: Event): () => void {
  const root = event.target as HTMLElement
  const rt = createRuntime()
  const controller = new AbortController()
  const { signal } = controller

  playerRuntimes.set(root, rt)

  rt.audio.addEventListener('playing', () => syncUI(rt), { signal })
  rt.audio.addEventListener('pause', () => syncUI(rt), { signal })
  rt.audio.addEventListener('loadedmetadata', () => syncUI(rt), {
    signal
  })
  rt.audio.addEventListener('timeupdate', () => syncUI(rt), { signal })
  rt.audio.addEventListener(
    'ended',
    () => loadTrack(rt, rt.trackIdx + 1, true),
    { signal }
  )
  rt.audio.addEventListener(
    'error',
    () => {
      syncUI(rt)
      showShellToast('Audio stream failed to load')
    },
    { signal }
  )

  document.addEventListener(
    'click',
    (e) => {
      const pop = document.getElementById('player-popover')
      const trigger = document.getElementById('player-track-trigger')

      if (!pop || pop.hidden) {
        return
      }

      const target = e.target as Node | null

      if (
        target &&
        (pop.contains(target) || trigger?.contains(target))
      ) {
        return
      }

      closePopover()
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        const pop = document.getElementById('player-popover')

        if (pop && !pop.hidden) {
          closePopover()
        }

        return
      }

      if (e.metaKey || e.ctrlKey || e.altKey) {
        return
      }

      const el = e.target as HTMLElement | null
      const tag = el?.tagName || ''
      const typing =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(el?.isContentEditable) ||
        Boolean(el?.closest('.CodeMirror'))

      if (typing) {
        return
      }

      if (e.key.toLowerCase() === 'm') {
        toggleMute(rt)
      } else if (
        e.code === 'Space' &&
        tag !== 'BUTTON' &&
        tag !== 'A'
      ) {
        e.preventDefault()
        togglePlayState(rt)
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

  document.addEventListener('player:prev', () => prevPlayerTrack(), { signal })
  document.addEventListener('player:next', () => nextPlayerTrack(), { signal })
  document.addEventListener('player:toggle', () => togglePlayer(), { signal })
  document.addEventListener('player:mute', () => togglePlayerMute(), { signal })
  document.addEventListener(
    'player:volume',
    (e) => {
      const detail = (e as CustomEvent<{ volume?: number }>).detail
      if (typeof detail?.volume === 'number') {
        setPlayerVolume(detail.volume)
      }
    },
    { signal }
  )
  document.addEventListener(
    'player:seek-preview',
    (e) => {
      const detail = (
        e as CustomEvent<{
          clientX: number
          left: number
          top: number
          width: number
        }>
      ).detail
      if (detail) {
        previewPlayerSeek(detail)
      }
    },
    { signal }
  )
  document.addEventListener(
    'player:seek-scrub',
    (e) => {
      const detail = (e as CustomEvent<{ pct?: number }>).detail
      if (typeof detail?.pct === 'number') {
        scrubPlayerSeek(detail.pct)
      }
    },
    { signal }
  )
  document.addEventListener(
    'player:seek-commit',
    (e) => {
      const detail = (e as CustomEvent<{ pct?: number }>).detail
      if (typeof detail?.pct === 'number') {
        commitPlayerSeek(detail.pct)
      }
    },
    { signal }
  )
  document.addEventListener(
    'player:pick-track',
    (e) => {
      const detail = (e as CustomEvent<{ idx?: number }>).detail
      if (typeof detail?.idx === 'number') {
        pickPlayerTrack(detail.idx)
      }
    },
    { signal }
  )

  renderTrackList(rt)
  syncUI(rt)

  return () => {
    controller.abort()
    rt.audio.pause()
    rt.audio.removeAttribute('src')
    rt.audio.load()
    if (playerRuntimes.get(root) === rt) {
      playerRuntimes.delete(root)
    }
  }
}
