export function openReactionPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const replyId = btn.dataset.replyId ?? ''
  if (replyId) {
    document.dispatchEvent(
      new CustomEvent('forum:open-react-picker', {
        detail: {
          anchor: btn,
          targetType: 'reply',
          targetId: replyId
        }
      })
    )
  }
}

export function quoteReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ??
    'member'
  const excerpt =
    node?.querySelector('p')?.textContent?.trim().slice(0, 140) ?? ''

  document.dispatchEvent(
    new CustomEvent('forum:quote-in-composer', {
      detail: { author, excerpt }
    })
  )
}

export function inlineReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ??
    'member'

  document.dispatchEvent(
    new CustomEvent('forum:focus-composer', {
      detail: {
        prefix: `@${author.toLowerCase().replaceAll(' ', '')} `
      }
    })
  )
}

export function toggleCollapse(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const node = trigger.closest<HTMLElement>('[data-node]')
  if (!node) {
    return
  }

  node.dataset.collapsed =
    node.dataset.collapsed === 'true' ? 'false' : 'true'
}
