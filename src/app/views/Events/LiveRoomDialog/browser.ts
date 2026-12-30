import { closeDialog, openDialog } from '#sense/browser'

function togglePressed(
  id: string,
  onLabel: string,
  offLabel: string
): boolean {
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

export function closeModal(): void {
  closeDialog('ev-room-modal')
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

  closeModal()

  if (streamUrl && /^https?:\/\//i.test(streamUrl)) {
    window.location.assign(streamUrl)
  }
}

export function setupLiveRoomDialog(): () => void {
  const onOpen = () => {
    openDialog('ev-room-modal')
  }

  document.addEventListener('events:open-room', onOpen)

  return () => {
    document.removeEventListener('events:open-room', onOpen)
  }
}
