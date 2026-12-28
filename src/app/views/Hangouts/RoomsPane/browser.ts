import { showShellToast } from '../../Shell/browser.ts'
import { openCreateRoomModal } from '../Overlays/browser.ts'

export function toggleAdminMode(event: Event): void {
  const btn = event.currentTarget
  const root = document.getElementById('hangouts')

  if (!(btn instanceof HTMLButtonElement) || !root) {
    return
  }

  const next = root.dataset.admin !== 'true'
  root.dataset.admin = String(next)
  btn.setAttribute('aria-pressed', String(next))
  showShellToast(next ? 'Host controls enabled' : 'Host controls hidden')
}

export function filterRooms(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const list = document.getElementById('hg-rooms-list')

  if (!list) {
    return
  }

  const q = input.value.trim().toLowerCase()

  for (const row of list.querySelectorAll<HTMLElement>('[data-room-id]')) {
    row.hidden = Boolean(q && !(row.textContent?.toLowerCase().includes(q) ?? false))
  }
}

export function openCreateRoom(): void {
  openCreateRoomModal()
}
