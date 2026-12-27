function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function openStreamModal(): void {
  document.dispatchEvent(new CustomEvent('hangouts:open-yt-modal'))
}

export function toggleLights(event: Event): void {
  const btn = event.currentTarget
  const root = document.getElementById('hangouts')

  if (!(btn instanceof HTMLButtonElement) || !root) {
    return
  }

  const dimmed = root.dataset.lights !== 'off'
  root.dataset.lights = dimmed ? 'off' : 'on'
  btn.setAttribute('aria-pressed', String(dimmed))
  showToast(dimmed ? 'Room lights dimmed' : 'Room lights on')
}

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
