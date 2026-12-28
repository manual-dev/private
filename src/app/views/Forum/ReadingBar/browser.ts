const COPY_RESET_MS = 1400

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function syncReadingProgress(scrollEl?: HTMLElement | null): void {
  const scroller =
    scrollEl ?? document.querySelector<HTMLElement>('[data-thread-scroll]')
  const bar = document.getElementById('fr-pane-bar')
  const progress = document.getElementById('fr-read-progress')

  if (!scroller) {
    return
  }

  const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight)
  const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))

  if (bar) {
    bar.dataset.scrolled = scroller.scrollTop > 48 ? 'true' : 'false'
  }

  if (progress) {
    progress.style.transform = `scaleX(${(pct / 100).toFixed(4)})`
    progress.style.opacity = scroller.scrollTop > 0 ? '1' : '0'
  }
}

export function toggleWatch(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))
  btn.title = next ? 'Watching thread' : 'Watch thread'
  showToast(next ? 'Watching this thread' : 'Stopped watching thread')
}

export function toggleBookmark(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const next = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(next))
  btn.title = next ? 'Bookmarked' : 'Bookmark thread'
  showToast(next ? 'Thread bookmarked' : 'Bookmark removed')
}

export function copyThreadLink(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const href = window.location.href

  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(href).catch(() => {})
  }

  btn.dataset.copied = 'true'
  showToast('Thread link copied')

  window.setTimeout(() => {
    delete btn.dataset.copied
  }, COPY_RESET_MS)
}

export function jumpToSolution(): void {
  document.dispatchEvent(new CustomEvent('forum:jump-solution'))
}

export function openNewThread(): void {
  document.dispatchEvent(new CustomEvent('forum:open-new-thread'))
}
