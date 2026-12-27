import {
  downloadText,
  el,
  getEvents,
  handleClick as handleEventsClick,
  mergeEvents,
  renderAll,
  renderPalette,
  savePersisted,
  showToast,
  syncNeFormat,
  syncRoomControls
} from '../browser.ts'
import { buildQrSvg, dateFromLocalInput, passCodeFor, resolveTz } from '../data.ts'

import type { EventFormat, TempoEvent } from '../data.ts'

export function handleClick(ev: Event): void {
  handleEventsClick(ev)
}

export function closeModal(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.closeModal
  if (!cur || !id) {
    return
  }
  const m = el(cur.root, id)
  if (m) {
    m.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    ;(ev.currentTarget as HTMLElement).hidden = true
  }
}

export function copyPassCode(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const code = passCodeFor(cur.state.passEventId)
  navigator.clipboard?.writeText(code).catch(() => {})
  showToast(cur.root, cur.state, 'Pass code copied')
}

export function downloadPass(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const code = passCodeFor(cur.state.passEventId)
  const svg = buildQrSvg(code, `Pass ${code}`)
    .replaceAll('var(--qr-bg, #faf6f0)', '#faf6f0')
    .replaceAll('var(--qr-fg, #18120c)', '#18120c')
  downloadText(`${code}.svg`, svg, 'image/svg+xml')
  showToast(cur.root, cur.state, 'Downloaded pass SVG')
}

export function toggleRoomMic(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.roomMic = !cur.state.roomMic
  syncRoomControls(cur.root, cur.state)
}

export function toggleRoomCam(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.roomCam = !cur.state.roomCam
  if (cur.state.roomCam) {
    cur.state.roomAudioOnly = false
  }
  syncRoomControls(cur.root, cur.state)
}

export function toggleRoomAudio(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.roomAudioOnly = !cur.state.roomAudioOnly
  if (cur.state.roomAudioOnly) {
    cur.state.roomCam = false
  }
  syncRoomControls(cur.root, cur.state)
}

export function toggleRoomCaptions(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.roomCaptions = !cur.state.roomCaptions
  syncRoomControls(cur.root, cur.state)
}

export function enterRoom(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  const modal = el(cur.root, 'ev-room-modal')
  if (modal) {
    modal.hidden = true
  }
  showToast(
    cur.root,
    cur.state,
    `Joined room (${cur.state.roomMic ? 'mic on' : 'mic muted'}, ${cur.state.roomCaptions ? 'captions on' : 'captions off'})`
  )
}

export function selectNewEventFormat(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.neFormat =
    (btn.dataset.neFormat as EventFormat) ?? 'virtual'
  syncNeFormat(cur.root, cur.state)
}

export function filterPalette(): void {
  const cur = getEvents()
  if (!cur) {
    return
  }
  cur.state.palIdx = 0
  renderPalette(cur.root, cur.state)
}

export function submitEventForm(ev: Event): void {
  ev.preventDefault()
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state, payload } = cur
  const title =
    el<HTMLInputElement>(root, 'ev-ne-title')?.value.trim() ?? ''
  const dateStr =
    el<HTMLInputElement>(root, 'ev-ne-date')?.value ?? '2026-12-26'
  const timeStr =
    el<HTMLInputElement>(root, 'ev-ne-time')?.value ?? '18:00'
  const durationMin = Number(
    el<HTMLSelectElement>(root, 'ev-ne-duration')?.value ?? 90
  )
  const topic =
    el<HTMLSelectElement>(root, 'ev-ne-topic')?.value ?? 'design'
  const capacity = Math.max(
    0,
    Number(el<HTMLInputElement>(root, 'ev-ne-capacity')?.value ?? 0)
  )
  const price =
    el<HTMLInputElement>(root, 'ev-ne-price')?.value.trim() || 'Free'
  const desc =
    el<HTMLTextAreaElement>(root, 'ev-ne-desc')?.value.trim() ||
    'Community gathering hosted on Tempo.'
  const platform =
    el<HTMLSelectElement>(root, 'ev-ne-platform')?.value ??
    'Tempo Live Room'
  const streamUrl =
    el<HTMLInputElement>(root, 'ev-ne-stream')?.value.trim() || ''
  const city =
    el<HTMLSelectElement>(root, 'ev-ne-city')?.value ?? 'Tbilisi'
  const venue =
    el<HTMLInputElement>(root, 'ev-ne-venue')?.value.trim() || ''
  const access = Array.from(
    root.querySelectorAll<HTMLInputElement>(
      'input[name="ev-ne-access"]:checked'
    )
  ).map((c) => c.value)
  if (!title) {
    return
  }

  const tz = resolveTz(state.prefs.tz)
  const startIso = dateFromLocalInput(dateStr, timeStr, tz).toISOString()
  const cityInfo = state.cities[city]

  const evId = state.editingId || `ev-custom-${Date.now()}`
  const existing = state.customEvents.find((e) => e.id === evId)
  const record: TempoEvent = {
    id: evId,
    title,
    format: state.neFormat,
    topic,
    start: startIso,
    durationMin,
    hostId: 'nina',
    city: state.neFormat === 'virtual' ? undefined : city,
    venue:
      state.neFormat === 'virtual'
        ? undefined
        : venue || `${city} Studio`,
    lat:
      state.neFormat === 'virtual' ? null : (cityInfo?.lat ?? null),
    lng:
      state.neFormat === 'virtual' ? null : (cityInfo?.lng ?? null),
    venueTz: state.neFormat === 'virtual' ? undefined : cityInfo?.tz,
    platform: state.neFormat === 'physical' ? undefined : platform,
    streamUrl: state.neFormat === 'physical' ? undefined : streamUrl,
    capacity,
    goingCount: existing?.goingCount ?? 1,
    privateCount: existing?.privateCount ?? 0,
    listedGuests: existing?.listedGuests ?? ['nina'],
    price,
    access,
    image:
      existing?.image ??
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=82',
    desc,
    runOfShow: existing?.runOfShow ?? [
      { offsetMin: 0, label: 'Welcome & intro' }
    ],
    qa: existing?.qa ?? [],
    custom: true
  }

  if (state.editingId) {
    state.customEvents = state.customEvents.map((e) =>
      e.id === evId ? record : e
    )
  } else {
    state.customEvents.push(record)
    state.rsvps[evId] = {
      status: 'going',
      plusOne: 0,
      showCard: state.prefs.showCard,
      note: '',
      reminder: true
    }
  }
  state.events = mergeEvents(
    payload.events,
    state.customEvents,
    state.qaOverrides
  )
  state.activeEventId = evId
  state.asideTab = 'event'
  state.hidePast = false
  savePersisted(state)
  const modal = el(root, 'ev-event-modal')
  if (modal) {
    modal.hidden = true
  }
  showToast(
    root,
    state,
    state.editingId ? 'Event updated' : 'Event published'
  )
  renderAll(root, state)
}
