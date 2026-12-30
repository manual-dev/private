export function selectEmojiCategory(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const cat = btn.dataset.emojiCat ?? ''
  for (const tab of document.querySelectorAll<HTMLElement>(
    '[data-emoji-cat]'
  )) {
    tab.dataset.active = String(tab === btn)
  }
  for (const cell of document.querySelectorAll<HTMLElement>(
    '[data-emoji-item]'
  )) {
    cell.hidden = Boolean(cat && cell.dataset.emojiGroup !== cat)
  }
}

export function pickEmoji(event: Event): void {
  const btn = event.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const emoji = btn.dataset.pickEmoji ?? ''
  const input = document.getElementById('hg-chat-input')
  if (input instanceof HTMLInputElement && emoji) {
    input.value += emoji
    input.focus()
  }
  const pop = document.getElementById('hg-emoji-popover')
  if (pop) {
    pop.hidden = true
  }
}

export function setupEmojiPopover(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ top?: number; left?: number }>
    ).detail
    const pop = document.getElementById('hg-emoji-popover')
    if (!pop) {
      return
    }
    if (typeof detail?.top === 'number') {
      pop.style.top = `${detail.top}px`
    }
    if (typeof detail?.left === 'number') {
      pop.style.left = `${detail.left}px`
    }
    pop.hidden = false
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      const pop = document.getElementById('hg-emoji-popover')
      if (pop && !pop.hidden) {
        pop.hidden = true
      }
    }
  }

  document.addEventListener('hangouts:open-emoji', onOpen)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:open-emoji', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
