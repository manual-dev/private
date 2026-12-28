const LAST_THREAD_KEY = 'forum:last-thread'
const TOPICS_SCROLL_KEY = 'forum:topics-scroll'
const RESTORE_SCROLL_KEY = 'forum:restore-topics-scroll'

function readScrollMap(): Record<string, number> {
  try {
    const raw = window.sessionStorage.getItem(TOPICS_SCROLL_KEY)

    if (!raw) {
      return {}
    }

    const parsed: unknown = JSON.parse(raw)

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, number>
    }
  } catch {
    // Ignore storage errors
  }

  return {}
}

function saveTopicsScroll(search: string, top: number): void {
  try {
    const map = readScrollMap()
    map[search] = Math.max(0, Math.round(top))
    window.sessionStorage.setItem(TOPICS_SCROLL_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage errors
  }
}

export function rememberTopicClick(event: Event): void {
  const link = event.currentTarget

  if (!(link instanceof HTMLElement)) {
    return
  }

  const threadId = link.dataset.threadId
  const scroller = document.getElementById('window-body')

  if (scroller) {
    saveTopicsScroll(window.location.search, scroller.scrollTop)
  }

  try {
    if (threadId) {
      window.sessionStorage.setItem(LAST_THREAD_KEY, threadId)
    }

    window.sessionStorage.setItem(RESTORE_SCROLL_KEY, '1')
  } catch {
    // Ignore storage errors
  }
}

export function setupTopicsPage(): () => void {
  let lastThreadId = ''
  let shouldRestore = false

  try {
    lastThreadId = window.sessionStorage.getItem(LAST_THREAD_KEY) ?? ''
    shouldRestore =
      window.sessionStorage.getItem(RESTORE_SCROLL_KEY) === '1'

    if (shouldRestore) {
      window.sessionStorage.removeItem(RESTORE_SCROLL_KEY)
    }
  } catch {
    return () => {}
  }

  let activeRow: HTMLElement | null = null

  if (lastThreadId) {
    const queue = document.getElementById('fr-queue')

    if (queue) {
      activeRow = queue.querySelector<HTMLElement>(
        `a[data-thread-id="${CSS.escape(lastThreadId)}"]`
      )

      if (activeRow) {
        activeRow.dataset.lastVisited = 'true'
      }
    }
  }

  let rafId = 0

  if (shouldRestore) {
    const scroller = document.getElementById('window-body')
    const scrollMap = readScrollMap()
    const savedTop = scrollMap[window.location.search]

    if (scroller && typeof savedTop === 'number' && Number.isFinite(savedTop)) {
      scroller.scrollTop = savedTop
      rafId = window.requestAnimationFrame(() => {
        if (document.getElementById('fr-topics-page')) {
          scroller.scrollTop = savedTop
        }
      })
    } else if (activeRow) {
      activeRow.scrollIntoView({ block: 'nearest' })
    }
  }

  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId)
    }
  }
}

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

  root.hidden = visible === 0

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
