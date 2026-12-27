export function setupChat(): () => void {
  const stream = document.getElementById('ch-msg-stream')

  if (stream) {
    stream.scrollTop = stream.scrollHeight
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') {
      return
    }

    for (const id of [
      'ch-emoji-pop',
      'ch-new-channel-modal',
      'ch-poll-modal',
      'ch-lightbox',
      'ch-insearch-bar'
    ]) {
      const el = document.getElementById(id)

      if (el && !el.hidden) {
        el.hidden = true
      }
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
