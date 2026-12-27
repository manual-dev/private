export function seekWithKeyboard(ev: Event): void {
  const kev = ev as KeyboardEvent
  if (kev.key === 'ArrowRight') {
    kev.preventDefault()
    document.dispatchEvent(
      new CustomEvent('hangouts:seek-delta', { detail: { deltaSec: 15 } })
    )
  } else if (kev.key === 'ArrowLeft') {
    kev.preventDefault()
    document.dispatchEvent(
      new CustomEvent('hangouts:seek-delta', { detail: { deltaSec: -15 } })
    )
  }
}
