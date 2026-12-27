export function selectDiffMode(ev: Event): void {
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.diffMode
  if (!mode) return
  document.dispatchEvent(
    new CustomEvent('wiki:select-diff-mode', { detail: { mode } })
  )
}

export function restoreRevision(): void {
  document.dispatchEvent(new CustomEvent('wiki:restore-revision'))
}

export function selectDiffFrom(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('wiki:select-diff-from', {
      detail: { id: (ev.currentTarget as HTMLSelectElement).value }
    })
  )
}

export function selectDiffTo(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('wiki:select-diff-to', {
      detail: { id: (ev.currentTarget as HTMLSelectElement).value }
    })
  )
}
