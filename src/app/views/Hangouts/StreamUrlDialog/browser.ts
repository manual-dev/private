import { closeDialog, openDialog } from '#sense/browser'

export function closeStreamUrlModal(): void {
  closeDialog('hg-yt-link-modal')
}

export function pickPreset(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const url = btn.dataset.presetUrl ?? ''
  const input = document.getElementById('hg-yt-url-input')
  if (input instanceof HTMLInputElement && url) {
    input.value = url
  }
}

export function setupStreamUrlDialog(): () => void {
  const open = () => {
    openDialog('hg-yt-link-modal')
  }

  document.addEventListener('hangouts:open-stream-url', open)
  return () => {
    document.removeEventListener('hangouts:open-stream-url', open)
  }
}
