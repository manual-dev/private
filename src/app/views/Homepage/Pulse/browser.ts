import { playPlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'
import { toggleSavedId } from '../browser.ts'

export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  playPlayer({ track: Number(btn.dataset.homePlay) || 0 })
  showShellToast('Playing in dock')
}

export function toggleSaved(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const id = btn.dataset.homeSave

  if (!id) {
    return
  }

  const added = toggleSavedId(id)

  showShellToast(added ? 'Saved to reading list' : 'Removed bookmark')
}
