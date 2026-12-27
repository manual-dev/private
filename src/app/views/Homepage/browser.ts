import * as asideCss from './Aside/style.css'
import * as pulseCss from './Pulse/style.css'

const SAVED_KEY = 'tempo_home_saved_v1'

interface HomepageRuntime {
  activeFilter: string
  savedIds: Set<string>
}

function loadArray(_key: string, fallback: string[]): Set<string> {
  try {
    const entry = document.cookie
      .split('; ')
      .find((part) => part.startsWith('home_saved='))
    if (entry) {
      const parsed = JSON.parse(
        decodeURIComponent(entry.slice('home_saved='.length))
      )
      if (Array.isArray(parsed)) {
        return new Set(parsed)
      }
    }
  } catch {}

  return new Set(fallback)
}

function saveArray(_key: string, set: Set<string>): void {
  const list = [...set]
  document.cookie = `home_saved=${encodeURIComponent(JSON.stringify(list))}; Path=/; Max-Age=31536000; SameSite=Lax`
}

function updateGreeting(): void {
  const greetEl = document.getElementById('home-greeting')
  const dateEl = document.getElementById('home-date')
  const now = new Date()

  if (greetEl) {
    const h = now.getHours()
    const salutation =
      h < 12
        ? 'Good morning'
        : h < 18
          ? 'Good afternoon'
          : 'Good evening'
    const nextGreet = `${salutation}, Nina`

    if (greetEl.textContent?.trim() !== nextGreet) {
      greetEl.textContent = nextGreet
    }
  }

  if (dateEl) {
    const nextDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(now)
    if (dateEl.textContent?.trim() !== nextDate) {
      dateEl.textContent = nextDate
    }
  }
}

function applyFilters(rt: HomepageRuntime): void {
  const pulseList = document.getElementById('home-pulse-list')

  if (!pulseList) {
    return
  }

  const filterInput = document.getElementById(
    'home-filter-input'
  ) as HTMLInputElement | null
  const pulseCount = document.getElementById('home-pulse-count')
  const pulseEmpty = document.getElementById('home-pulse-empty')
  const q = (filterInput?.value || '').trim().toLowerCase()
  let visible = 0

  for (const row of pulseList.querySelectorAll<HTMLElement>(
    `.${pulseCss.pulseRow}`
  )) {
    const groupOk =
      rt.activeFilter === 'all' ||
      row.dataset.pulseGroup === rt.activeFilter
    const textOk = !q || (row.textContent || '').toLowerCase().includes(q)
    const show = groupOk && textOk

    row.hidden = !show

    if (show) {
      visible++
    }
  }

  if (pulseCount) {
    pulseCount.textContent = `${visible} ${visible === 1 ? 'update' : 'updates'}`
  }

  if (pulseEmpty) {
    pulseEmpty.hidden = visible > 0
  }
}

function syncSavedUI(rt: HomepageRuntime): void {
  const pulseList = document.getElementById('home-pulse-list')

  if (!pulseList) {
    return
  }

  const savedBadge = document.getElementById('home-saved-badge')
  const savedList = document.getElementById('home-saved-list')

  for (const btn of pulseList.querySelectorAll<HTMLButtonElement>(
    '[data-home-save]'
  )) {
    const nextPressed = String(rt.savedIds.has(btn.dataset.homeSave || ''))
    if (btn.getAttribute('aria-pressed') !== nextPressed) {
      btn.setAttribute('aria-pressed', nextPressed)
    }
  }

  if (savedBadge) {
    const nextCount = String(rt.savedIds.size)
    if (savedBadge.textContent?.trim() !== nextCount) {
      savedBadge.textContent = nextCount
    }
  }

  if (!savedList) {
    return
  }

  const rows = [
    ...pulseList.querySelectorAll<HTMLElement>(`.${pulseCss.pulseRow}`)
  ].filter((r) => rt.savedIds.has(r.dataset.pulseId || ''))
  const existingIds = [
    ...savedList.querySelectorAll<HTMLElement>('[data-remove-saved]')
  ].map((el) => el.dataset.removeSaved || '')
  const nextIds = rows.map((r) => r.dataset.pulseId || '')
  if (
    existingIds.length === nextIds.length &&
    existingIds.every((id, i) => id === nextIds[i]) &&
    (nextIds.length > 0 || savedList.querySelector(`.${asideCss.haEmpty}`))
  ) {
    return
  }

  savedList.innerHTML = ''

  if (!rows.length) {
    const empty = document.createElement('p')

    empty.className = asideCss.haEmpty
    empty.textContent =
      'Bookmark updates from the stream to keep them here.'
    savedList.appendChild(empty)

    return
  }

  for (const r of rows) {
    const id = r.dataset.pulseId || ''
    const card = document.createElement('div')

    card.className = asideCss.savedMiniRow

    const link = document.createElement('a')

    link.href = r.dataset.pulseHref || '/'

    const title = document.createElement('strong')

    title.textContent = r.dataset.pulseTitle || id

    const meta = document.createElement('span')

    meta.textContent = r.dataset.pulseApp || ''
    link.append(title, meta)

    const del = document.createElement('button')

    del.type = 'button'
    del.textContent = '×'
    del.dataset.removeSaved = id
    del.setAttribute('aria-label', 'Remove bookmark')
    card.append(link, del)
    savedList.appendChild(card)
  }
}

function removeSavedId(rt: HomepageRuntime, id: string): void {
  rt.savedIds.delete(id)
  saveArray(SAVED_KEY, rt.savedIds)
  syncSavedUI(rt)
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'Removed bookmark' }
    })
  )
}

function toggleSavedId(rt: HomepageRuntime, id: string): void {
  let added = false

  if (rt.savedIds.has(id)) {
    rt.savedIds.delete(id)
  } else {
    rt.savedIds.add(id)
    added = true
  }

  saveArray(SAVED_KEY, rt.savedIds)
  syncSavedUI(rt)
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: {
        message: added ? 'Saved to reading list' : 'Removed bookmark'
      }
    })
  )
}

function hideMemberPop(): void {
  const memberPop = document.getElementById('home-member-pop')

  if (memberPop) {
    memberPop.hidden = true
  }
}

function setActiveFilter(rt: HomepageRuntime, filter: string): void {
  rt.activeFilter = filter
  applyFilters(rt)
}

export function filterFeed(): void {
  document.dispatchEvent(new CustomEvent('homepage:filter'))
}

export async function handleMemberCard(event: Event): Promise<void> {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-copy-handle]'
  )

  if (!btn) {
    return
  }

  const handle = btn.dataset.copyHandle || ''

  try {
    await navigator.clipboard.writeText(handle)
  } catch {}

  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: `Copied ${handle}` }
    })
  )
}

export function setupHomepage(_event: Event): () => void {
  const controller = new AbortController()
  const { signal } = controller
  const rt: HomepageRuntime = {
    activeFilter: 'all',
    savedIds: loadArray(SAVED_KEY, ['p-news-1', 'p-blog-1'])
  }

  document.addEventListener(
    'homepage:filter',
    () => applyFilters(rt),
    { signal }
  )

  document.addEventListener(
    'homepage:set-filter',
    (e) => {
      const filter = (e as CustomEvent<{ filter?: string }>).detail
        ?.filter
      if (filter) {
        setActiveFilter(rt, filter)
      }
    },
    { signal }
  )

  document.addEventListener(
    'homepage:remove-saved',
    (e) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id
      if (id) {
        removeSavedId(rt, id)
      }
    },
    { signal }
  )

  document.addEventListener(
    'homepage:toggle-saved',
    (e) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id
      if (id) {
        toggleSavedId(rt, id)
      }
    },
    { signal }
  )

  document.addEventListener(
    'click',
    (e) => {
      const memberPop = document.getElementById('home-member-pop')

      if (
        memberPop &&
        !memberPop.hidden &&
        !memberPop.contains(e.target as Node)
      ) {
        hideMemberPop()
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        hideMemberPop()
      }
    },
    { signal }
  )

  updateGreeting()
  syncSavedUI(rt)

  return () => {
    controller.abort()
  }
}
