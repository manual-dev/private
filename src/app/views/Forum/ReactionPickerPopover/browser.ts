function positionNear(
  popover: HTMLElement,
  anchor: HTMLElement
): void {
  const rect = anchor.getBoundingClientRect()
  popover.style.top = `${Math.min(window.innerHeight - 60, rect.bottom + 8)}px`
  popover.style.left = `${Math.min(window.innerWidth - 260, Math.max(12, rect.left))}px`
}

function closeReactionPopover(): void {
  const el = document.getElementById('fr-react-popover')

  if (el) {
    el.hidden = true
    delete el.dataset.targetType
    delete el.dataset.targetId
  }
}

export function pickEmoji(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const emoji = btn.dataset.pickEmoji
  const popover = document.getElementById('fr-react-popover')
  const targetType = popover?.dataset.targetType
  const targetId = popover?.dataset.targetId

  if (!emoji || !targetType || !targetId) {
    closeReactionPopover()
    return
  }

  const form = document.getElementById('fr-react-form')
  const typeInput = document.getElementById('fr-react-target-type')
  const idInput = document.getElementById('fr-react-target-id')
  const emojiInput = document.getElementById('fr-react-emoji')

  if (
    form instanceof HTMLFormElement &&
    typeInput instanceof HTMLInputElement &&
    idInput instanceof HTMLInputElement &&
    emojiInput instanceof HTMLInputElement
  ) {
    typeInput.value = targetType
    idInput.value = targetId
    emojiInput.value = emoji
    form.requestSubmit()
  }

  closeReactionPopover()
}

export function setupReactionPicker(): () => void {
  const onOpen = (event: Event) => {
    const detail = (
      event as CustomEvent<{
        anchor?: HTMLElement
        targetType?: 'thread' | 'reply'
        targetId?: string
      }>
    ).detail
    const popover = document.getElementById('fr-react-popover')

    if (
      !popover ||
      !detail?.anchor ||
      !detail.targetType ||
      !detail.targetId
    ) {
      return
    }

    popover.dataset.targetType = detail.targetType
    popover.dataset.targetId = detail.targetId
    popover.hidden = false
    positionNear(popover, detail.anchor)
  }

  const onDocClick = (event: Event) => {
    const target = event.target

    if (!(target instanceof Element)) {
      return
    }

    if (
      !target.closest('#fr-react-popover') &&
      !target.closest('[data-action="open-react-picker"]')
    ) {
      closeReactionPopover()
    }
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeReactionPopover()
    }
  }

  document.addEventListener('forum:open-react-picker', onOpen)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('forum:open-react-picker', onOpen)
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onKeydown)
  }
}
