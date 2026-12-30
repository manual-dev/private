export type ToastTone = 'neutral' | 'done' | 'warn' | 'del'

export function showToast(
  message: string,
  tone: ToastTone = 'neutral',
  durationMs = 3600
): void {
  const viewport = document.getElementById('sense-toast-viewport')

  if (!viewport) {
    return
  }

  const item = document.createElement('div')
  item.dataset.senseToast = tone
  item.setAttribute('role', tone === 'del' ? 'alert' : 'status')
  item.setAttribute(
    'aria-live',
    tone === 'del' ? 'assertive' : 'polite'
  )
  item.textContent = message
  viewport.append(item)

  globalThis.setTimeout(() => {
    item.remove()
  }, durationMs)
}
