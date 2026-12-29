import { restoreOpener } from '../_internal/focus.ts'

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
  if (event.target instanceof HTMLDialogElement && event.target === event.currentTarget) {
    event.target.close()
    restoreOpener(event.target)
  }
}
