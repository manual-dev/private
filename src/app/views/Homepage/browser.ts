import * as asideCss from './Aside/style.css'
import * as pulseCss from './Pulse/style.css'

const SAVED_KEY = 'tempo_home_saved_v1'

interface HomepageRuntime {
  activeFilter: string
  savedIds: Set<string>
}

function loadArray(key: string, fallback: string[]): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')

    if (Array.isArray(raw)) {
      return new Set(raw)
    }
  } catch {}

  return new Set(fallback)
}

function saveArray(key: string, set: Set<string>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
  } catch {}
}

function moveGlider(): void {
  const tabsWrap = document.getElementById('home-tabs')
  const glider = document.getElementById('home-tab-glider')

  if (!tabsWrap || !glider) {
    return
  }

  const active = tabsWrap.querySelector<HTMLButtonElement>(
    '.ht-tab[data-active="true"]'
  )

  if (!active || active.offsetWidth === 0) {
    return
  }

  glider.style.width = `${active.offsetWidth}px`
  glider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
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

    greetEl.textContent = `${salutation}, Nina`
  }

  if (dateEl) {
    dateEl.textContent = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(now)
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
    btn.setAttribute(
      'aria-pressed',
      String(rt.savedIds.has(btn.dataset.homeSave || ''))
    )
  }

  if (savedBadge) {
    savedBadge.textContent = String(rt.savedIds.size)
  }

  if (!savedList) {
    return
  }

  savedList.innerHTML = ''
  const rows = [
    ...pulseList.querySelectorAll<HTMLElement>(`.${pulseCss.pulseRow}`)
  ].filter((r) => rt.savedIds.has(r.dataset.pulseId || ''))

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
  requestAnimationFrame(moveGlider)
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

  let rafOuter = 0
  let rafInner = 0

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

  window.addEventListener('resize', moveGlider, {
    passive: true,
    signal
  })

  updateGreeting()
  syncSavedUI(rt)
  rafOuter = requestAnimationFrame(() => {
    rafInner = requestAnimationFrame(moveGlider)
  })

  return () => {
    controller.abort()
    cancelAnimationFrame(rafOuter)
    cancelAnimationFrame(rafInner)
  }
}
