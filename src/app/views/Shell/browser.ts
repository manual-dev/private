export function showShellToast(
  message: string,
  durationMs = 1700
): void {
  const el = document.getElementById('shell-toast')
  if (!el || !message) return
  el.textContent = message
  el.dataset.open = 'true'
  const prev = Number(el.dataset.toastTimer || 0)
  if (prev) window.clearTimeout(prev)
  const id = window.setTimeout(() => {
    delete el.dataset.open
    delete el.dataset.toastTimer
  }, durationMs)
  el.dataset.toastTimer = String(id)
}
