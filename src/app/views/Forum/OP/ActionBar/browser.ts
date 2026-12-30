export function openReactionPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const threadId = btn.dataset.threadId ?? ''
  if (threadId) {
    document.dispatchEvent(
      new CustomEvent('forum:open-react-picker', {
        detail: {
          anchor: btn,
          targetType: 'thread',
          targetId: threadId
        }
      })
    )
  }
}

export function replyToOp(): void {
  document.dispatchEvent(new CustomEvent('forum:focus-composer'))
}
