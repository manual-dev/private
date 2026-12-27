export function prevTrack(): void {
  document.dispatchEvent(new CustomEvent('player:prev'))
}

export function togglePlay(): void {
  document.dispatchEvent(new CustomEvent('player:toggle'))
}

export function nextTrack(): void {
  document.dispatchEvent(new CustomEvent('player:next'))
}

export function previewSeek(event: Event): void {
  const pointer = event as PointerEvent
  const seekWrap = event.currentTarget as HTMLElement
  const r = seekWrap.getBoundingClientRect()

  document.dispatchEvent(
    new CustomEvent('player:preview-seek', {
      detail: {
        clientX: pointer.clientX,
        left: r.left,
        top: r.top,
        width: r.width
      }
    })
  )
}

export function scrubSeek(event: Event): void {
  const seekEl = event.currentTarget as HTMLInputElement

  document.dispatchEvent(
    new CustomEvent('player:scrub-seek', {
      detail: { pct: Number(seekEl.value) / 1000 }
    })
  )
}

export function commitSeek(event: Event): void {
  const seekEl = event.currentTarget as HTMLInputElement

  document.dispatchEvent(
    new CustomEvent('player:commit-seek', {
      detail: { pct: Number(seekEl.value) / 1000 }
    })
  )
}

export function hideSeekPreview(): void {
  const seekTip = document.getElementById('player-seek-tip')

  if (seekTip) {
    seekTip.hidden = true
  }
}
