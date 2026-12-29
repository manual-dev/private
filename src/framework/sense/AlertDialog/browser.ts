import { restoreOpener } from '../_internal/focus.ts'

export function closeAlertDialog(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const dialog = btn.closest('dialog')

  if (dialog instanceof HTMLDialogElement && dialog.open) {
    dialog.close('cancel')
    restoreOpener(dialog)
  }
}

export function blockAlertEscape(event: Event): void {
  event.preventDefault()
}
