import { openPalette } from './Overlays/browser.ts'

export function setupHangouts(): () => void {
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openPalette()
      return
    }

    if (event.key !== 'Escape') {
      return
    }

    for (const id of [
      'hg-emoji-popover',
      'hg-prefs-popover',
      'hg-yt-link-modal',
      'hg-create-room-modal',
      'hg-poll-modal',
      'hg-palette'
    ]) {
      const el = document.getElementById(id)

      if (el && !el.hidden) {
        el.hidden = true
      }
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
