import { showShellToast } from '../../Shell/browser.ts'

function togglePressed(id: string, onLabel: string, offLabel: string): boolean {
  const btn = document.getElementById(id)

  if (!btn) {
    return false
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))
  btn.dataset.active = String(next)
  const label = btn.querySelector('span')

  if (label) {
    label.textContent = next ? onLabel : offLabel
  }

  return next
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const palLink = target.closest<HTMLAnchorElement>('[data-pal-link]')

  if (palLink) {
    const pal = document.getElementById('ev-palette')

    if (pal) {
      pal.hidden = true
    }

    return
  }

  const palAction = target.closest<HTMLButtonElement>('[data-pal-action]')

  if (palAction?.dataset.palAction === 'host') {
    const pal = document.getElementById('ev-palette')
    const modal = document.getElementById('ev-event-modal')

    if (pal) {
      pal.hidden = true
    }

    if (modal) {
      modal.hidden = false
    }
  }
}

export function closeModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.closeModal
  const modal = id ? document.getElementById(id) : null

  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function copyPassCode(): void {
  const code = document.getElementById('ev-pass-code')?.textContent?.trim() ?? ''

  if (!code) {
    return
  }

  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showShellToast('Pass code copied')
}

export function downloadPass(): void {
  const svg = document.querySelector<SVGSVGElement>('#ev-qr-shell svg')
  if (!svg) {
    return
  }

  const serialized = new XMLSerializer().serializeToString(svg)
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const code = document.getElementById('ev-pass-code')?.textContent?.trim() || 'tempo-pass'
  link.href = url
  link.download = `${code.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}.svg`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function toggleRoomMic(): void {
  const on = togglePressed('ev-room-mic-btn', 'Mic on', 'Mic off')
  const status = document.getElementById('ev-room-status')
  if (status) {
    status.textContent = on
      ? 'Microphone armed for local preview.'
      : 'Mic and camera start off by default.'
  }
}

export function toggleRoomCam(): void {
  const on = togglePressed('ev-room-cam-btn', 'Cam on', 'Cam off')
  const status = document.getElementById('ev-room-status')
  if (status) {
    status.textContent = on
      ? 'Camera armed for local preview.'
      : 'Mic and camera start off by default.'
  }
}

export function toggleRoomAudio(): void {
  togglePressed('ev-room-audio-btn', 'Audio-only', 'Video + audio')
}

export function toggleRoomCaptions(): void {
  togglePressed('ev-room-cap-btn', 'Captions on', 'Captions off')
}

export function enterRoom(): void {
  const modal = document.getElementById('ev-room-modal')
  const streamUrl = modal?.dataset.streamUrl?.trim()

  if (modal) {
    modal.hidden = true
  }

  if (streamUrl && /^https?:\/\//i.test(streamUrl)) {
    window.location.assign(streamUrl)
  }
}

export function selectNewEventFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null

  if (!btn) {
    return
  }

  const format = btn.dataset.neFormat ?? 'virtual'
  const options = document.querySelectorAll<HTMLButtonElement>('[data-ne-format]')

  for (const entry of options) {
    entry.dataset.active = entry.dataset.neFormat === format ? 'true' : 'false'
  }

  const formatInput = document.getElementById('ev-ne-format-input')
  if (formatInput instanceof HTMLInputElement) {
    formatInput.value = format
  }

  const virtualFields = document.getElementById('ev-ne-virtual-fields')
  const physicalFields = document.getElementById('ev-ne-physical-fields')

  if (virtualFields) {
    virtualFields.hidden = format === 'physical'
  }

  if (physicalFields) {
    physicalFields.hidden = format === 'virtual'
  }
}

export function filterPalette(): void {
  const input = document.getElementById('ev-pal-input')
  const q =
    input instanceof HTMLInputElement ? input.value.trim().toLowerCase() : ''
  const items = document.querySelectorAll<HTMLElement>('#ev-pal-list [data-pal-text]')

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function closeEventModalAfterSubmit(): void {
  const modal = document.getElementById('ev-event-modal')

  if (modal) {
    modal.hidden = true
  }
}
