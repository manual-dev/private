import {
  focusFirstControl,
  rememberOpener,
  restoreOpener
} from '../_internal/focus.ts'

export function openDialog(id: string): void {
  const el = document.getElementById(id)

  if (!(el instanceof HTMLDialogElement) || el.open) {
    return
  }

  rememberOpener(el)
  el.showModal()
  focusFirstControl(el)
}

export function closeDialog(id: string): void {
  const el = document.getElementById(id)

  if (!(el instanceof HTMLDialogElement) || !el.open) {
    return
  }

  el.close()
  restoreOpener(el)
}

export function openDialogFromTrigger(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const targetId = trigger.dataset.dialogTarget

  if (targetId) {
    openDialog(targetId)
  }
}

export function handleDialogBackdropClick(event: Event): void {
  const target = event.target
  const current = event.currentTarget

  if (target instanceof HTMLDialogElement && target === current) {
    target.close()
    restoreOpener(target)
  }
}

export function handleDialogCloseButton(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const dialog = btn.closest('dialog')

  if (dialog instanceof HTMLDialogElement && dialog.open) {
    dialog.close()
    restoreOpener(dialog)
  }
}
