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
  globalBound: boolean
}

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '--:--'
  const t = Math.floor(sec)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

function getRuntime(): PlayerRuntime {
  const w = window as unknown as { __tempoPlayer?: PlayerRuntime }
  if (w.__tempoPlayer) return w.__tempoPlayer

  let trackIdx = 0
  let volume = 0.8
  let muted = false
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || 'null'
    )
    if (saved && typeof saved === 'object') {
      if (Number.isInteger(saved.trackIdx))
        trackIdx =
          (saved.trackIdx + DEFAULT_TRACKS.length) %
          DEFAULT_TRACKS.length
      if (typeof saved.volume === 'number')
        volume = Math.max(0, Math.min(1, saved.volume))
      if (typeof saved.muted === 'boolean') muted = saved.muted
    }
  } catch {}

  const audio = new Audio()
  audio.preload = 'none'
  audio.volume = volume
  audio.muted = muted

  w.__tempoPlayer = {
    audio,
    trackIdx,
    currentMeta: DEFAULT_TRACKS[trackIdx],
    seeking: false,
    globalBound: false
  }
  return w.__tempoPlayer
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
  } catch {}
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function emitChange(rt: PlayerRuntime): void {
  document.dispatchEvent(
    new CustomEvent('player:change', {
      detail: {
        playing: !rt.audio.paused,
        trackIdx: rt.trackIdx,
        title: rt.currentMeta.title,
        artist: rt.currentMeta.artist,
        currentTime: rt.audio.currentTime,
        duration: rt.audio.duration
      }
    })
  )
}

function syncUI(rt: PlayerRuntime): void {
  const root = document.getElementById('player')
  if (!root) return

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

  if (titleEl) titleEl.textContent = rt.currentMeta.title
  if (artistEl) artistEl.textContent = rt.currentMeta.artist
  if (coverEl && coverEl.src !== rt.currentMeta.cover)
    coverEl.src = rt.currentMeta.cover

  const hasDur =
    Number.isFinite(rt.audio.duration) && rt.audio.duration > 0
  if (durEl)
    durEl.textContent = hasDur ? fmtSec(rt.audio.duration) : '--:--'
  if (!rt.seeking) {
    const pct = hasDur
      ? (rt.audio.currentTime / rt.audio.duration) * 100
      : 0
    if (seekFill) seekFill.style.width = `${pct}%`
    if (seekEl) seekEl.value = String(Math.round(pct * 10))
    if (curEl) curEl.textContent = fmtSec(rt.audio.currentTime || 0)
  }

  const volPct = rt.audio.muted
    ? 0
    : Math.round(rt.audio.volume * 100)
  muteBtn?.setAttribute('aria-pressed', String(rt.audio.muted))
  if (volEl) volEl.value = String(Math.round(rt.audio.volume * 100))
  if (volFill) volFill.style.width = `${volPct}%`
}

function renderTrackList(rt: PlayerRuntime): void {
  const list = document.getElementById('player-track-list')
  if (!list) return
  list.innerHTML = ''
  DEFAULT_TRACKS.forEach((t, i) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'pp-item'
    if (rt.currentMeta.url === t.url) btn.dataset.active = 'true'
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
    btn.addEventListener('click', () => {
      loadTrack(rt, i, true)
      closePopover()
    })
    list.appendChild(btn)
  })
}

function closePopover(): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')
  if (pop) pop.hidden = true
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

function loadCustom(
  rt: PlayerRuntime,
  meta: PlayerTrack,
  autoPlay: boolean
): void {
  rt.currentMeta = meta
  rt.audio.src = meta.url
  syncUI(rt)
  renderTrackList(rt)
  if (autoPlay) {
    rt.audio.play().catch(() => {
      syncUI(rt)
      toast('Stream blocked — check network')
    })
  }
  emitChange(rt)
}

function loadTrack(
  rt: PlayerRuntime,
  idx: number,
  autoPlay: boolean
): void {
  rt.trackIdx =
    ((idx % DEFAULT_TRACKS.length) + DEFAULT_TRACKS.length) %
    DEFAULT_TRACKS.length
  persist(rt)
  loadCustom(rt, DEFAULT_TRACKS[rt.trackIdx], autoPlay)
}

function togglePlay(rt: PlayerRuntime): void {
  if (!rt.audio.src) {
    loadCustom(rt, rt.currentMeta, true)
    return
  }
  if (rt.audio.paused) {
    rt.audio.play().catch(() => {
      syncUI(rt)
      toast('Stream blocked — check network')
    })
  } else {
    rt.audio.pause()
  }
}

export function initPlayer(): void {
  const rt = getRuntime()
  const root = document.getElementById('player')

  if (!rt.globalBound) {
    rt.globalBound = true

    rt.audio.addEventListener('playing', () => {
      syncUI(rt)
      emitChange(rt)
    })
    rt.audio.addEventListener('pause', () => {
      syncUI(rt)
      emitChange(rt)
    })
    rt.audio.addEventListener('loadedmetadata', () => syncUI(rt))
    rt.audio.addEventListener('timeupdate', () => syncUI(rt))
    rt.audio.addEventListener('ended', () =>
      loadTrack(rt, rt.trackIdx + 1, true)
    )
    rt.audio.addEventListener('error', () => {
      syncUI(rt)
      emitChange(rt)
      toast('Audio stream failed to load')
    })

    document.addEventListener('player:play', (e) => {
      const d = (e as CustomEvent<PlayerPlayDetail>).detail || {}
      if (d.url) {
        loadCustom(
          rt,
          {
            url: d.url,
            title: d.title || 'Audio',
            artist: d.artist || 'Tempo',
            cover: d.cover || DEFAULT_TRACKS[0].cover
          },
          true
        )
      } else if (typeof d.track === 'number') {
        loadTrack(rt, d.track, true)
      } else {
        togglePlay(rt)
      }
    })

    document.addEventListener('player:pause', () => rt.audio.pause())
    document.addEventListener('player:toggle', () => togglePlay(rt))
    document.addEventListener('player:next', () =>
      loadTrack(rt, rt.trackIdx + 1, true)
    )
    document.addEventListener('player:prev', () => {
      if (rt.audio.currentTime > 3) rt.audio.currentTime = 0
      else loadTrack(rt, rt.trackIdx - 1, true)
    })

    document.addEventListener('click', (e) => {
      const pop = document.getElementById('player-popover')
      const trigger = document.getElementById('player-track-trigger')
      if (!pop || pop.hidden) return
      const target = e.target as Node | null
      if (
        target &&
        (pop.contains(target) || trigger?.contains(target))
      )
        return
      closePopover()
    })

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const pop = document.getElementById('player-popover')
        if (pop && !pop.hidden) closePopover()
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      const tag = el?.tagName || ''
      const typing =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(el?.isContentEditable) ||
        Boolean(el?.closest('.CodeMirror'))
      if (typing) return

      if (e.key.toLowerCase() === 'm') {
        rt.audio.muted = !rt.audio.muted
        persist(rt)
        syncUI(rt)
      } else if (
        e.code === 'Space' &&
        tag !== 'BUTTON' &&
        tag !== 'A'
      ) {
        e.preventDefault()
        togglePlay(rt)
      }
    })

    window.addEventListener(
      'resize',
      () => {
        const pop = document.getElementById('player-popover')
        if (pop && !pop.hidden) positionPopover()
      },
      { passive: true }
    )
  }

  if (!root || root.dataset.playerWired === 'true') {
    syncUI(rt)
    return
  }
  root.dataset.playerWired = 'true'

  const trigger = document.getElementById('player-track-trigger')
  const playBtn = document.getElementById('player-play')
  const prevBtn = document.getElementById('player-prev')
  const nextBtn = document.getElementById('player-next')
  const muteBtn = document.getElementById('player-mute')
  const seekWrap = document.getElementById('player-seek-wrap')
  const seekEl = document.getElementById(
    'player-seek'
  ) as HTMLInputElement | null
  const seekFill = document.getElementById('player-seek-fill')
  const seekTip = document.getElementById('player-seek-tip')
  const curEl = document.getElementById('player-cur')
  const volEl = document.getElementById(
    'player-vol'
  ) as HTMLInputElement | null

  trigger?.addEventListener('click', (e) => {
    e.stopPropagation()
    const pop = document.getElementById('player-popover')
    if (!pop) return
    const willOpen = pop.hidden
    pop.hidden = !willOpen
    trigger.setAttribute('aria-expanded', String(willOpen))
    if (willOpen) {
      renderTrackList(rt)
      positionPopover()
    }
  })

  playBtn?.addEventListener('click', () => togglePlay(rt))
  prevBtn?.addEventListener('click', () => {
    if (rt.audio.currentTime > 3) rt.audio.currentTime = 0
    else loadTrack(rt, rt.trackIdx - 1, true)
  })
  nextBtn?.addEventListener('click', () =>
    loadTrack(rt, rt.trackIdx + 1, true)
  )
  muteBtn?.addEventListener('click', () => {
    rt.audio.muted = !rt.audio.muted
    persist(rt)
    syncUI(rt)
  })
  volEl?.addEventListener('input', () => {
    const v = Number(volEl.value) / 100
    rt.audio.volume = v
    rt.audio.muted = v === 0
    persist(rt)
    syncUI(rt)
  })
  seekEl?.addEventListener('input', () => {
    rt.seeking = true
    const pct = Number(seekEl.value) / 1000
    if (seekFill) seekFill.style.width = `${pct * 100}%`
    if (curEl && Number.isFinite(rt.audio.duration))
      curEl.textContent = fmtSec(pct * rt.audio.duration)
  })
  seekEl?.addEventListener('change', () => {
    if (Number.isFinite(rt.audio.duration)) {
      rt.audio.currentTime =
        (Number(seekEl.value) / 1000) * rt.audio.duration
    }
    rt.seeking = false
  })
  seekWrap?.addEventListener('pointermove', (e) => {
    if (
      !seekTip ||
      !Number.isFinite(rt.audio.duration) ||
      rt.audio.duration <= 0
    )
      return
    const r = seekWrap.getBoundingClientRect()
    const pct = Math.max(
      0,
      Math.min(1, (e.clientX - r.left) / r.width)
    )
    seekTip.hidden = false
    seekTip.style.left = `${r.left + pct * r.width}px`
    seekTip.style.top = `${r.top - 6}px`
    seekTip.textContent = fmtSec(pct * rt.audio.duration)
  })
  seekWrap?.addEventListener('pointerleave', () => {
    if (seekTip) seekTip.hidden = true
  })

  renderTrackList(rt)
  syncUI(rt)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPlayer)
} else {
  initPlayer()
}
