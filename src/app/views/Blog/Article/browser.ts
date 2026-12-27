function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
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

  const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight)
  const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))
  bar.style.width = `${pct.toFixed(1)}%`
}

export function handleArticleClick(event: Event): void {
  const target = event.target

  if (!(target instanceof Element)) {
    return
  }

  const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code]')

  if (copyBtn) {
    const code = copyBtn.dataset.copyCode ?? ''

    if (navigator.clipboard?.writeText && code) {
      void navigator.clipboard.writeText(code).catch(() => {})
    }

    showToast('Snippet copied')
    return
  }

  const likeBtn = target.closest<HTMLButtonElement>('[data-like-post], [data-action="like-post"]')

  if (likeBtn) {
    const pressed = likeBtn.getAttribute('aria-pressed') === 'true'
    const countEl = likeBtn.querySelector('span')
    const count = Number(countEl?.textContent ?? '0') || 0
    likeBtn.setAttribute('aria-pressed', String(!pressed))

    if (countEl) {
      countEl.textContent = String(pressed ? Math.max(0, count - 1) : count + 1)
    }

    return
  }

  const saveBtn = target.closest<HTMLButtonElement>('[data-save-post], [data-action="save-post"]')

  if (saveBtn) {
    const pressed = saveBtn.getAttribute('aria-pressed') !== 'true'
    saveBtn.setAttribute('aria-pressed', String(pressed))
    showToast(pressed ? 'Post saved' : 'Removed from saved')
  }
}

export function handleCommentSubmit(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget

  if (!(form instanceof HTMLFormElement)) {
    return
  }

  const textarea = form.querySelector('textarea')
  const text = textarea?.value.trim() ?? ''

  if (!text) {
    return
  }

  form.reset()
  showToast('Comment posted')
}
