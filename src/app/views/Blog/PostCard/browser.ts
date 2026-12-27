function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function handleCardClick(event: Event): void {
  const target = event.target

  if (!(target instanceof Element)) {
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
