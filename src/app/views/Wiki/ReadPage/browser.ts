function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function syncReaderProgress(ev: Event): void {
  const scroller = ev.currentTarget

  if (!(scroller instanceof HTMLElement)) {
    return
  }

  const max = scroller.scrollHeight - scroller.clientHeight
  const pct = max > 0 ? Math.min(100, Math.round((scroller.scrollTop / max) * 100)) : 0
  const bar = document.getElementById('wk-read-progress')

  if (bar) {
    bar.style.width = `${pct}%`
  }
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code]')

  if (copyBtn?.dataset.copyCode) {
    const code = document.getElementById(`wk-code-${copyBtn.dataset.copyCode}`)

    if (code?.textContent && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code.textContent).catch(() => {})
    }

    copyBtn.textContent = 'Copied'
    setTimeout(() => {
      copyBtn.textContent = 'Copy'
    }, 1400)
    return
  }

  const verifyBtn = target.closest<HTMLButtonElement>('[data-quick-verify]')

  if (verifyBtn) {
    verifyBtn.closest('div')?.parentElement?.remove()
    showToast('Page marked verified today')
    return
  }

  const missingBtn = target.closest<HTMLButtonElement>('[data-create-missing]')

  if (missingBtn?.dataset.createMissing) {
    const titleInput = document.getElementById('wk-np-title')
    const modal = document.getElementById('wk-new-modal')

    if (titleInput instanceof HTMLInputElement) {
      titleInput.value = missingBtn.dataset.createMissing
    }

    if (modal) {
      modal.hidden = false
    }
  }
}

export function handleChange(ev: Event): void {
  const target = ev.target

  if (target instanceof HTMLInputElement && target.dataset.toggleTask) {
    const item = target.closest<HTMLElement>('[data-done]')

    if (item) {
      item.dataset.done = target.checked ? 'true' : 'false'
    }

    showToast(target.checked ? 'Task checked off' : 'Task reopened')
  }
}
