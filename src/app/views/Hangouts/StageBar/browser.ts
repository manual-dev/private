export function openStreamUrlModal(): void {
  document.dispatchEvent(new CustomEvent('hangouts:open-stream-url'))
}

export function togglePrefsPopover(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const rect = btn.getBoundingClientRect()
  document.dispatchEvent(
    new CustomEvent('hangouts:toggle-prefs', {
      detail: {
        top: rect.bottom + 8,
        left: Math.max(
          12,
          Math.min(window.innerWidth - 260, rect.right - 240)
        )
      }
    })
  )
}
