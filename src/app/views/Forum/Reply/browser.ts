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

export function toggleCollapse(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const node = trigger.closest<HTMLElement>('[data-node]')

  if (!node) {
    return
  }

  const isParentTrigger =
    trigger.hasAttribute('data-elbow') || trigger.hasAttribute('data-trunk')
  const target = isParentTrigger
    ? node.parentElement?.closest<HTMLElement>('[data-node]') ?? node
    : node

  target.dataset.collapsed =
    target.dataset.collapsed === 'true' ? 'false' : 'true'
}

export function collapseAll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const container = document.getElementById('fr-replies-container')

  if (!container) {
    return
  }

  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>('[data-has-children="true"]')
  )
  const shouldCollapse = btn.dataset.collapsedAll !== 'true'

  for (const node of nodes) {
    node.dataset.collapsed = shouldCollapse ? 'true' : 'false'
  }

  btn.dataset.collapsedAll = String(shouldCollapse)
  btn.textContent = shouldCollapse ? 'Expand all' : 'Collapse all'
}

export function sortReplies(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const mode = btn.dataset.replySort ?? 'oldest'
  const container = document.getElementById('fr-replies-container')

  if (!container) {
    return
  }

  const bar = btn.parentElement

  if (bar) {
    for (const chip of bar.querySelectorAll<HTMLElement>('[data-reply-sort]')) {
      if (chip === btn) {
        chip.dataset.active = 'true'
      } else {
        delete chip.dataset.active
      }
    }
  }

  const items = Array.from(
    container.querySelectorAll<HTMLElement>(':scope > [data-node]')
  )

  items.sort((a, b) => {
    if (mode === 'top') {
      const va = Number(a.dataset.votes ?? '0') || 0
      const vb = Number(b.dataset.votes ?? '0') || 0
      return vb - va
    }

    const ta = Number(a.dataset.createdAt ?? '0') || 0
    const tb = Number(b.dataset.createdAt ?? '0') || 0
    return mode === 'newest' ? tb - ta : ta - tb
  })

  for (const item of items) {
    container.append(item)
  }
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

  const node = btn.closest<HTMLElement>('[data-node]')

  if (node) {
    node.dataset.votes = String(nextCount)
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

  const container = btn.closest<HTMLElement>('[data-actions]')

  document.dispatchEvent(
    new CustomEvent('forum:open-react-picker', {
      detail: { anchor: btn, container }
    })
  )
}

export function quoteReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ?? 'member'
  const excerpt =
    node?.querySelector('p')?.textContent?.trim().slice(0, 140) ?? ''

  document.dispatchEvent(
    new CustomEvent('forum:quote-reply', {
      detail: { author, excerpt }
    })
  )
}

export function inlineReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ?? 'member'

  document.dispatchEvent(
    new CustomEvent('forum:focus-composer', {
      detail: { prefix: `@${author.toLowerCase().replaceAll(' ', '')} ` }
    })
  )
}

export function toggleSolution(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')

  if (!node) {
    return
  }

  const already = node.dataset.solution === 'true'
  const container = document.getElementById('fr-replies-container')

  if (container) {
    for (const other of container.querySelectorAll<HTMLElement>(
      '[data-solution="true"]'
    )) {
      other.dataset.solution = 'false'
      const markBtn = other.querySelector<HTMLButtonElement>(
        '[data-action="mark-solution"]'
      )

      if (markBtn) {
        delete markBtn.dataset.variant
        markBtn.textContent = 'Mark answer'
      }
    }
  }

  if (!already) {
    node.dataset.solution = 'true'
    btn.dataset.variant = 'solution'
    btn.textContent = 'Unmark answer'
    showToast('Marked as accepted answer')
  } else {
    showToast('Answer mark removed')
  }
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
