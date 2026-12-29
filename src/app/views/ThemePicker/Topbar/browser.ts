export function setupTopbar(event: Event): () => void {
  const input = event.target as HTMLInputElement
  const controller = new AbortController()

  document.addEventListener(
    'keydown',
    (ev) => {
      const tag = (ev.target as HTMLElement | null)?.tagName || ''
      const typing =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

      if (
        !typing &&
        !ev.metaKey &&
        !ev.ctrlKey &&
        !ev.altKey &&
        ev.key === '/'
      ) {
        if (input.isConnected) {
          ev.preventDefault()
          input.focus()
        }
      }
    },
    { signal: controller.signal }
  )

  return () => controller.abort()
}
