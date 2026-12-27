export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  document.dispatchEvent(
    new CustomEvent('player:play', {
      detail: { track: Number(btn.dataset.homePlay) || 0 }
    })
  )
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'Playing in dock' }
    })
  )
}

export function toggleSaved(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const id = btn.dataset.homeSave

  if (!id) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('homepage:toggle-saved', { detail: { id } })
  )
}
