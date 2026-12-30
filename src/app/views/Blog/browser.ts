import { showShellToast } from '../Shell/browser.ts'

export function copyCurrentPostLink(): void {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard
      .writeText(window.location.href)
      .catch(() => {})
  }

  showShellToast('Article link copied')
}

export function changeSort(event: Event): void {
  const select = event.currentTarget

  if (!(select instanceof HTMLSelectElement)) {
    return
  }

  const url = new URL(window.location.href)

  if (select.value === 'latest') {
    url.searchParams.delete('sort')
  } else {
    url.searchParams.set('sort', select.value)
  }

  window.location.assign(`${url.pathname}${url.search}`)
}

export function syncArticleProgress(event: Event): void {
  const scroller = event.currentTarget

  if (!(scroller instanceof HTMLElement)) {
    return
  }

  const bar = document.getElementById('blog-read-progress')

  if (!bar) {
    return
  }

  const max = Math.max(
    1,
    scroller.scrollHeight - scroller.clientHeight
  )
  const pct = Math.min(
    100,
    Math.max(0, (scroller.scrollTop / max) * 100)
  )
  bar.style.width = `${pct.toFixed(1)}%`
}

export function setupBlog(): void {
  // No global custom event listeners required.
}
