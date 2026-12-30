import { showShellToast } from '../../Shell/browser.ts'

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

export function handleArticleClick(event: Event): void {
  const target = event.target

  if (!(target instanceof Element)) {
    return
  }

  const copyBtn = target.closest<HTMLButtonElement>(
    '[data-copy-code]'
  )

  if (copyBtn) {
    const code = copyBtn.dataset.copyCode ?? ''

    if (navigator.clipboard?.writeText && code) {
      void navigator.clipboard.writeText(code).catch(() => {})
    }

    showShellToast('Snippet copied')
    return
  }

  const linkBtn = target.closest<HTMLButtonElement>(
    '[data-copy-link]'
  )

  if (linkBtn) {
    const slug = linkBtn.dataset.copyLink ?? ''
    const url = slug
      ? `${window.location.origin}/blog/${encodeURIComponent(slug)}`
      : window.location.href

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).catch(() => {})
    }

    showShellToast('Article link copied')
  }
}
