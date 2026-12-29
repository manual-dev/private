export function togglePrefsPopover(event: Event): void {
  const btn = event.currentTarget
  const pop = document.getElementById('hg-prefs-popover')

  if (!pop || !(btn instanceof HTMLElement)) {
    return
  }

  const show = pop.hidden
  pop.hidden = !show

  if (show) {
    const rect = btn.getBoundingClientRect()
    pop.style.top = `${rect.bottom + 8}px`
    pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 260, rect.right - 240))}px`
  }
}
