export function toggleMute(): void {
  document.dispatchEvent(new CustomEvent('player:mute'))
}

export function setVolume(event: Event): void {
  const volEl = event.currentTarget as HTMLInputElement

  document.dispatchEvent(
    new CustomEvent('player:set-volume', {
      detail: { volume: Number(volEl.value) / 100 }
    })
  )
}
