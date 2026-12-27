function updateFilterCount(root: HTMLElement): void {
  const rows = root.querySelectorAll<HTMLElement>('[data-thread-id]')
  let visible = 0

  for (const row of rows) {
    if (!row.hidden) {
      visible += 1
    }
  }

  const countEl = document.getElementById('fr-list-count')

  if (countEl) {
    countEl.textContent = String(visible)
  }

  const emptyEl = document.getElementById('fr-list-empty')

  if (emptyEl) {
    emptyEl.hidden = visible > 0
  }
}

export function filterThreads(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const queue = document.getElementById('fr-queue')

  if (!queue) {
    return
  }

  const query = input.value.trim().toLowerCase()

  for (const row of queue.querySelectorAll<HTMLElement>('[data-thread-id]')) {
    if (!query) {
      row.hidden = false
      continue
    }

    const text = row.textContent?.toLowerCase() ?? ''
    row.hidden = !text.includes(query)
  }

  updateFilterCount(queue)
}

export function handleSearchKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent) || event.key !== 'Enter') {
    return
  }

  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  event.preventDefault()

  const url = new URL(window.location.href)
  const q = input.value.trim()

  if (q) {
    url.searchParams.set('q', q)
  } else {
    url.searchParams.delete('q')
  }

  window.location.assign(`${url.pathname}${url.search}`)
}
