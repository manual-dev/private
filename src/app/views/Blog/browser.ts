function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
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

  const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight)
  const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))
  bar.style.width = `${pct.toFixed(1)}%`
}

export function handleClick(event: Event): void {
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

  const saveBtn = target.closest<HTMLButtonElement>('[data-save-post]')

  if (saveBtn) {
    event.preventDefault()
    const pressed = saveBtn.getAttribute('aria-pressed') !== 'true'
    saveBtn.setAttribute('aria-pressed', String(pressed))
    showToast(pressed ? 'Post saved' : 'Removed from saved')
    return
  }

  const likeBtn = target.closest<HTMLButtonElement>('[data-like-post]')

  if (likeBtn) {
    event.preventDefault()
    const pressed = likeBtn.getAttribute('aria-pressed') === 'true'
    const countEl = likeBtn.querySelector('span')
    const count = Number(countEl?.textContent ?? '0') || 0
    likeBtn.setAttribute('aria-pressed', String(!pressed))

    if (countEl) {
      countEl.textContent = String(pressed ? Math.max(0, count - 1) : count + 1)
    }
  }
}

export function handleSubmit(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  showToast('Comment posted')
}

export function setupBlog(): () => void {
  const onCopyLink = () => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(window.location.href).catch(() => {})
    }

    showToast('Article link copied')
  }

  const onShowIndex = () => {
    window.location.assign('/blog')
  }

  const onSelectFilter = (event: Event) => {
    const filter = (event as CustomEvent<{ filter?: string }>).detail?.filter

    if (!filter) {
      return
    }

    const url = new URL('/blog', window.location.origin)

    if (filter !== 'all') {
      url.searchParams.set('filter', filter)
    }

    window.location.assign(`${url.pathname}${url.search}`)
  }

  const onToggleSave = () => {
    const btn = document.getElementById('blog-topbar-save')

    if (btn instanceof HTMLButtonElement) {
      const pressed = btn.getAttribute('aria-pressed') !== 'true'
      btn.setAttribute('aria-pressed', String(pressed))
      showToast(pressed ? 'Post saved' : 'Removed from saved')
    }
  }

  document.addEventListener('blog:copy-post-link', onCopyLink)
  document.addEventListener('blog:show-index', onShowIndex)
  document.addEventListener('blog:select-filter', onSelectFilter)
  document.addEventListener('blog:toggle-current-save', onToggleSave)

  return () => {
    document.removeEventListener('blog:copy-post-link', onCopyLink)
    document.removeEventListener('blog:show-index', onShowIndex)
    document.removeEventListener('blog:select-filter', onSelectFilter)
    document.removeEventListener('blog:toggle-current-save', onToggleSave)
  }
}
