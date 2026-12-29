export function closeAltPopover(): void {
  const pop = document.getElementById('soc-alt-popover')
  if (pop) {
    pop.hidden = true
  }
}

export function setupAltPopover(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ altText?: string }>).detail
    const pop = document.getElementById('soc-alt-popover')
    const text = document.getElementById('soc-alt-pop-text')
    if (text) {
      text.textContent = detail?.altText ?? ''
    }
    if (pop) {
      pop.hidden = false
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeAltPopover()
    }
  }

  document.addEventListener('social:open-alt-popover', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('social:open-alt-popover', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
