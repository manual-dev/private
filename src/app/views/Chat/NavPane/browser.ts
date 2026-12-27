function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function presenceKey(value: string): string {
  if (value === 'Deep focus') {
    return 'focus'
  }

  if (value === 'In a huddle') {
    return 'huddle'
  }

  if (value === 'Away') {
    return 'away'
  }

  return 'active'
}

export function filterConversations(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const q = input.value.trim().toLowerCase()
  let visible = 0

  for (const row of document.querySelectorAll<HTMLElement>('[data-conv-id]')) {
    const matches = !q || (row.textContent?.toLowerCase().includes(q) ?? false)
    row.hidden = !matches

    if (matches) {
      visible += 1
    }
  }

  const empty = document.getElementById('ch-nav-empty')

  if (empty) {
    empty.hidden = visible > 0
  }
}

export function markAllRead(): void {
  const total = document.getElementById('ch-unread-total')

  if (total) {
    total.textContent = '0'
  }

  for (const row of document.querySelectorAll<HTMLElement>(
    '[data-unread="true"]'
  )) {
    row.dataset.unread = 'false'
  }

  showToast('All conversations marked read')
}

export function openNewChannelModal(): void {
  document.dispatchEvent(new CustomEvent('chat:open-new-channel'))
}

export function updatePresence(event: Event): void {
  const select = event.currentTarget

  if (!(select instanceof HTMLSelectElement)) {
    return
  }

  const dot = document.getElementById('ch-me-dot')

  if (dot) {
    dot.dataset.presence = presenceKey(select.value)
  }

  showToast(`Status set to ${select.value}`)
}
