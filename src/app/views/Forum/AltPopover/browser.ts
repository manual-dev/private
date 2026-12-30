function positionNear(
  popover: HTMLElement,
  anchor: HTMLElement
): void {
  const rect = anchor.getBoundingClientRect()
  popover.style.top = `${Math.min(window.innerHeight - 60, rect.bottom + 8)}px`
  popover.style.left = `${Math.min(window.innerWidth - 260, Math.max(12, rect.left))}px`
}

export function closeAltPopover(): void {
  const el = document.getElementById('fr-alt-popover')

  if (el) {
    el.hidden = true
  }
}

export function setupAltPopover(): () => void {
  const onOpen = (event: Event) => {
    const detail = (
      event as CustomEvent<{ anchor?: HTMLElement; text?: string }>
    ).detail
    const popover = document.getElementById('fr-alt-popover')
    const textEl = document.getElementById('fr-alt-text')

    if (!popover || !detail?.anchor) {
      return
    }

    if (textEl) {
      textEl.textContent = detail.text ?? ''
    }

    popover.hidden = false
    positionNear(popover, detail.anchor)
  }

  const onDocClick = (event: Event) => {
    const target = event.target

    if (!(target instanceof Element)) {
      return
    }

    if (
      !target.closest('#fr-alt-popover') &&
      !target.closest('[data-action="open-alt"]')
    ) {
      closeAltPopover()
    }
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeAltPopover()
    }
  }

  document.addEventListener('forum:open-alt-popover', onOpen)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('forum:open-alt-popover', onOpen)
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onKeydown)
  }
}
