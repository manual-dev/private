import {
  focusFirstControl,
  rememberOpener,
  restoreOpener
} from '../../_internal/focus.ts'

export function openAlertDialog(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const targetId = trigger.dataset.dialogTarget

  if (!targetId) {
    return
  }

  const dialog = document.getElementById(targetId)

  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    rememberOpener(dialog)
    dialog.showModal()
    focusFirstControl(dialog)
  }
}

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
