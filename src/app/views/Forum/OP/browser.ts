const POP_MS = 260
const COPY_RESET_MS = 1400

function popElement(el: HTMLElement): void {
  el.dataset.pop = 'true'
  window.setTimeout(() => {
    delete el.dataset.pop
  }, POP_MS)
}

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function toggleVote(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const countEl = btn.querySelector('span')
  const pressed = btn.getAttribute('aria-pressed') === 'true'
  const current = Number(countEl?.textContent ?? '0') || 0
  const nextCount = pressed ? Math.max(0, current - 1) : current + 1

  btn.setAttribute('aria-pressed', String(!pressed))

  if (countEl) {
    countEl.textContent = String(nextCount)
  }

  popElement(btn)
}

export function toggleReaction(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const countEl = btn.querySelector('span')
  const pressed = btn.getAttribute('aria-pressed') === 'true'
  const current = Number(countEl?.textContent ?? '0') || 0
  const nextCount = pressed ? Math.max(0, current - 1) : current + 1

  btn.setAttribute('aria-pressed', String(!pressed))

  if (countEl) {
    countEl.textContent = String(nextCount)
  }

  popElement(btn)
}

export function openReactionPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('forum:open-react-picker', {
      detail: { anchor: btn, containerId: 'fr-op-actions' }
    })
  )
}

export function openAltPopover(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const alt = btn.dataset.alt ?? ''

  document.dispatchEvent(
    new CustomEvent('forum:open-alt', { detail: { anchor: btn, text: alt } })
  )
}

export function copyCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const wrap = btn.closest('[data-code-wrap]')
  const code = wrap?.querySelector('code')?.textContent ?? ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  const prev = btn.textContent
  btn.textContent = 'Copied'
  showToast('Snippet copied')

  window.setTimeout(() => {
    btn.textContent = prev || 'Copy'
  }, COPY_RESET_MS)
}

export function toggleUnread(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const isUnread = btn.dataset.unread === 'true'
  btn.dataset.unread = isUnread ? 'false' : 'true'
  btn.textContent = isUnread ? 'Mark unread' : 'Mark read'
  showToast(isUnread ? 'Marked as read' : 'Marked as unread')
}

export function replyToThread(): void {
  document.dispatchEvent(new CustomEvent('forum:focus-composer'))
}

export function jumpToSolution(): void {
  document.dispatchEvent(new CustomEvent('forum:jump-solution'))
}

export function votePollOption(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const poll = btn.closest<HTMLElement>('[data-poll]')

  if (!poll) {
    return
  }

  const optionId = btn.dataset.optionId ?? ''
  const previous = poll.dataset.picked ?? ''
  const picked = previous === optionId ? '' : optionId
  poll.dataset.picked = picked
  poll.dataset.hasVote = picked ? 'true' : 'false'

  const buttons = Array.from(
    poll.querySelectorAll<HTMLButtonElement>('[data-option-id]')
  )
  const counts = buttons.map((opt) => {
    const base = Number(opt.dataset.baseVotes ?? '0') || 0
    return base + (opt.dataset.optionId === picked ? 1 : 0)
  })
  const total = counts.reduce((sum, n) => sum + n, 0)

  for (let i = 0; i < buttons.length; i += 1) {
    const opt = buttons[i]
    const pct = total > 0 ? Math.round((counts[i] / total) * 100) : 0
    opt.dataset.selected = String(opt.dataset.optionId === picked)
    opt.style.setProperty('--poll-pct', `${pct}%`)
    const pctEl = opt.querySelector('[data-poll-pct]')

    if (pctEl) {
      pctEl.textContent = `${pct}%`
    }
  }

  const metaEl = poll.querySelector('[data-poll-meta]')
  const statusLabel = poll.dataset.statusLabel ?? 'Open poll'
  const closesIn = poll.dataset.closesIn ?? ''

  if (metaEl) {
    metaEl.textContent = `${statusLabel} · ${total} votes${closesIn ? ` · ${closesIn}` : ''}`
  }
}
