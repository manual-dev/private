export function openNewPageModal(): void {
  document.dispatchEvent(new CustomEvent('wiki:open-new'))
}

function showWikiToast(message: string): void {
  const el = document.getElementById('wk-toast')
  if (!el) {
    return
  }
  el.textContent = message
  el.hidden = false
  const prev = Number(el.dataset.timer || '0')
  if (prev) {
    window.clearTimeout(prev)
  }
  el.dataset.timer = String(
    window.setTimeout(() => {
      el.hidden = true
      delete el.dataset.timer
    }, 1800)
  )
}

export function copyPageLink(): void {
  const url = window.location.href
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard
      .writeText(url)
      .then(() => showWikiToast('Link copied'))
      .catch(() => showWikiToast('Could not copy link'))
    return
  }
  showWikiToast(url)
}
