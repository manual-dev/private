import { showShellToast } from '../../Shell/browser.ts'

function formatTimestamp(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

function getEmbedOrigin(nocookie: boolean): string {
  return nocookie
    ? 'https://www.youtube-nocookie.com'
    : 'https://www.youtube.com'
}

function buildEmbedIframe(
  ytId: string,
  nocookie: boolean,
  startSec: number
): HTMLIFrameElement {
  const iframe = document.createElement('iframe')
  const start = Math.max(0, Math.floor(startSec))
  iframe.src = `${getEmbedOrigin(nocookie)}/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0&start=${start}`
  iframe.title = 'Hangout screening player'
  iframe.allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
  iframe.allowFullscreen = true
  iframe.style.width = '100%'
  iframe.style.height = '100%'
  iframe.style.border = '0'
  return iframe
}

function updateTimelineDisplay(sec: number): void {
  const rail = document.getElementById('hg-tl-rail')
  const fill = document.getElementById('hg-tl-fill')
  const timeEl = document.getElementById('hg-tl-time')
  if (!rail) {
    return
  }
  const duration = Math.max(
    1,
    Number(rail.getAttribute('aria-valuemax') ?? '1')
  )
  const clamped = Math.max(0, Math.min(duration, Math.floor(sec)))
  rail.setAttribute('aria-valuenow', String(clamped))
  if (timeEl) {
    timeEl.textContent = formatTimestamp(clamped)
  }
  if (fill) {
    fill.style.transform = `scaleX(${clamped / duration})`
  }
}

function seekPlayerTo(sec: number): void {
  updateTimelineDisplay(sec)
  const host = document.getElementById('hg-embed-host')
  const frame = document.getElementById('hg-theater-frame')
  if (host && !host.hidden && frame) {
    const ytId = frame.dataset.ytId ?? ''
    const nocookie = frame.dataset.nocookie !== 'false'
    if (ytId) {
      host.replaceChildren(buildEmbedIframe(ytId, nocookie, sec))
    }
  }
}

export function setupTheater(): () => void {
  const onSeek = (ev: Event) => {
    const detail = (ev as CustomEvent<{ sec?: number }>).detail
    if (typeof detail?.sec === 'number') {
      seekPlayerTo(detail.sec)
    }
  }
  document.addEventListener('hangouts:seek-sec', onSeek)
  return () => {
    document.removeEventListener('hangouts:seek-sec', onSeek)
  }
}

export function openStreamUrlModal(): void {
  document.dispatchEvent(new CustomEvent('hangouts:open-stream-url'))
}

export function openPollModal(): void {
  document.dispatchEvent(new CustomEvent('hangouts:open-create-poll'))
}

export function tuneIn(): void {
  const frame = document.getElementById('hg-theater-frame')
  const curtain = document.getElementById('hg-screen-curtain')
  const host = document.getElementById('hg-embed-host')
  const closeBtn = document.getElementById('hg-reload-embed-btn')
  const rail = document.getElementById('hg-tl-rail')
  if (!frame || !host) {
    return
  }
  const ytId = frame.dataset.ytId ?? ''
  const nocookie = frame.dataset.nocookie !== 'false'
  const startSec =
    Number(rail?.getAttribute('aria-valuenow') ?? '0') || 0
  if (!ytId) {
    return
  }
  host.replaceChildren(buildEmbedIframe(ytId, nocookie, startSec))
  host.hidden = false
  if (curtain) {
    curtain.hidden = true
  }
  if (closeBtn) {
    closeBtn.hidden = false
  }
}

export function closeEmbed(): void {
  const curtain = document.getElementById('hg-screen-curtain')
  const host = document.getElementById('hg-embed-host')
  const closeBtn = document.getElementById('hg-reload-embed-btn')
  if (host) {
    host.replaceChildren()
    host.hidden = true
  }
  if (curtain) {
    curtain.hidden = false
  }
  if (closeBtn) {
    closeBtn.hidden = true
  }
}

export function toggleClockPlay(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const playing = btn.getAttribute('aria-pressed') === 'true'
  btn.setAttribute('aria-pressed', String(!playing))
}

export function resyncTimeline(): void {
  const frame = document.getElementById('hg-theater-frame')
  const base = Number(frame?.dataset.elapsedSec ?? '0') || 0
  seekPlayerTo(base)
  showShellToast('Synced to room clock')
}

export function seekWithKeyboard(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }
  const rail = event.currentTarget
  if (!(rail instanceof HTMLElement)) {
    return
  }
  const cur = Number(rail.getAttribute('aria-valuenow') ?? '0') || 0
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    seekPlayerTo(cur + 15)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    seekPlayerTo(cur - 15)
  }
}

export function seekByClick(event: Event): void {
  if (!(event instanceof MouseEvent)) {
    return
  }
  const rail = event.currentTarget
  if (!(rail instanceof HTMLElement)) {
    return
  }
  const rect = rail.getBoundingClientRect()
  if (rect.width <= 0) {
    return
  }
  const ratio = Math.max(
    0,
    Math.min(1, (event.clientX - rect.left) / rect.width)
  )
  const duration = Math.max(
    1,
    Number(rail.getAttribute('aria-valuemax') ?? '1')
  )
  seekPlayerTo(ratio * duration)
}

export function jumpToSec(event: Event): void {
  event.stopPropagation()
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const sec = Number(btn.dataset.jumpSec ?? '0') || 0
  seekPlayerTo(sec)
}

export function sendReactionBurst(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const burstBtn = document.getElementById('hg-toggle-bursts-btn')
  if (burstBtn?.getAttribute('aria-pressed') === 'false') {
    return
  }
  const layer = document.getElementById('hg-reaction-burst-layer')
  const emoji = btn.dataset.sendReaction ?? ''
  if (!layer || !emoji) {
    return
  }
  const el = document.createElement('span')
  el.textContent = emoji
  el.style.position = 'absolute'
  el.style.bottom = '16px'
  el.style.left = `${20 + Math.random() * 60}%`
  el.style.fontSize = '24px'
  el.style.pointerEvents = 'none'
  el.style.transition =
    'transform 1.1s ease-out, opacity 1.1s ease-out'
  el.style.transform = 'translateY(0) scale(1)'
  el.style.opacity = '1'
  layer.append(el)
  window.requestAnimationFrame(() => {
    el.style.transform = 'translateY(-140px) scale(1.25)'
    el.style.opacity = '0'
  })
  window.setTimeout(() => el.remove(), 1200)
}

export function toggleBursts(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const enabled = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(enabled))
}

export function copyInviteLink(): void {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard
      .writeText(window.location.href)
      .catch(() => {})
  }
  showShellToast('Invite link copied')
}

export function submitSlowModeForm(event: Event): void {
  const select = event.currentTarget
  if (select instanceof HTMLSelectElement) {
    select.form?.requestSubmit()
  }
}

export function submitMoodForm(event: Event): void {
  const select = event.currentTarget
  if (select instanceof HTMLSelectElement) {
    select.form?.requestSubmit()
  }
}
