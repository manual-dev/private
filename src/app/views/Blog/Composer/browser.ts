export function openComposer(): void {
  // Composer dialog is wired directly when enabled.
}

export function hideComposer(): void {
  // Composer dialog is wired directly when enabled.
}

export function dismissComposer(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    hideComposer()
  }
}

export function publishPost(ev: Event): void {
  ev.preventDefault()
}
