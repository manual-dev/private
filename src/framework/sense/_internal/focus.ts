const openerByDialog = new WeakMap<Element, HTMLElement>()

export function rememberOpener(dialog: Element): void {
  const active = document.activeElement

  if (active instanceof HTMLElement && !dialog.contains(active)) {
    openerByDialog.set(dialog, active)
  }
}

export function restoreOpener(dialog: Element): void {
  const opener = openerByDialog.get(dialog)

  openerByDialog.delete(dialog)

  if (opener && opener.isConnected) {
    opener.focus()
  }
}

export function focusFirstControl(root: Element): void {
  const target = root.querySelector<HTMLElement>(
    '[autofocus], button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )

  target?.focus()
}
