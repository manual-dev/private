import {
  focusFirstControl,
  rememberOpener,
  restoreOpener
} from '../../_internal/focus.ts'

export function openDrawer(event: Event): void {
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

export function closeDrawer(event: Event): void {
  const target = event.currentTarget

  if (!(target instanceof HTMLElement)) {
    return
  }

  const dialog = target.closest('dialog')

  if (dialog instanceof HTMLDialogElement && dialog.open) {
    dialog.close()
    restoreOpener(dialog)
  }
}

export function handleDrawerBackdrop(event: Event): void {
  if (
    event.target instanceof HTMLDialogElement &&
    event.target === event.currentTarget
  ) {
    event.target.close()
    restoreOpener(event.target)
  }
}
