import { playPlayer } from '../Player/browser.ts'
import { showShellToast } from '../Shell/browser.ts'
import * as asideCss from './Aside/style.css'
import * as pulseCss from './Pulse/style.css'
import * as css from './style.css'

const SAVED_KEY = 'tempo_home_saved_v1'

let activeFilter = 'all'
let savedIds = new Set<string>(['p-news-1', 'p-blog-1'])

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

function applyFilters(): void {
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
      activeFilter === 'all' || row.dataset.pulseGroup === activeFilter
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

function syncSavedUI(): void {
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
      String(savedIds.has(btn.dataset.homeSave || ''))
    )
  }

  if (savedBadge) {
    savedBadge.textContent = String(savedIds.size)
  }

  if (!savedList) {
    return
  }

  savedList.innerHTML = ''
  const rows = [
    ...pulseList.querySelectorAll<HTMLElement>(`.${pulseCss.pulseRow}`)
  ].filter((r) => savedIds.has(r.dataset.pulseId || ''))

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

export function handleSavedList(event: Event): void {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-remove-saved]'
  )
  const id = btn?.dataset.removeSaved

  if (!id) {
    return
  }

  savedIds.delete(id)
  saveArray(SAVED_KEY, savedIds)
  syncSavedUI()
  showShellToast('Removed bookmark')
}

function hideMemberPop(): void {
  const memberPop = document.getElementById('home-member-pop')

  if (memberPop) {
    memberPop.hidden = true
  }
}

export function selectFilterTab(event: Event): void {
  const btn = event.currentTarget as HTMLButtonElement
  const tabsWrap = document.getElementById('home-tabs')

  activeFilter = btn.dataset.homeFilter || 'all'

  if (tabsWrap) {
    for (const b of tabsWrap.querySelectorAll<HTMLButtonElement>(
      '[data-home-filter]'
    )) {
      if (b === btn) {
        b.dataset.active = 'true'
      } else {
        delete b.dataset.active
      }
    }
  }

  applyFilters()
  requestAnimationFrame(moveGlider)
}

export function filterFeed(): void {
  applyFilters()
}

export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  playPlayer({ track: Number(btn.dataset.homePlay) || 0 })
  showShellToast('Playing in dock')
}

export function toggleSaved(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const id = btn.dataset.homeSave

  if (!id) {
    return
  }

  if (savedIds.has(id)) {
    savedIds.delete(id)
    showShellToast('Removed bookmark')
  } else {
    savedIds.add(id)
    showShellToast('Saved to reading list')
  }

  saveArray(SAVED_KEY, savedIds)
  syncSavedUI()
}

export function openMemberCard(event: Event): void {
  event.stopPropagation()

  const memberBtn = event.currentTarget as HTMLElement
  const memberPop = document.getElementById('home-member-pop')

  if (!memberPop) {
    return
  }

  try {
    const m = JSON.parse(memberBtn.dataset.memberCard || '{}')

    memberPop.innerHTML = ''

    const top = document.createElement('div')

    top.className = css.hmpTop

    const img = document.createElement('img')

    img.src = m.avatar || ''
    img.alt = ''

    if (m.illus) {
      img.className = css.illus
    }

    const meta = document.createElement('div')
    const strong = document.createElement('strong')

    strong.textContent = m.name || ''

    const sub = document.createElement('span')

    sub.textContent = `${m.handle || ''} · ${m.role || ''}`
    meta.append(strong, sub)
    top.append(img, meta)

    const p = document.createElement('p')

    p.textContent = m.note || ''

    const foot = document.createElement('div')

    foot.className = css.hmpFoot

    const tag = document.createElement('span')

    tag.textContent = 'Compact card · opt-out'

    const copy = document.createElement('button')

    copy.type = 'button'
    copy.textContent = 'Copy handle'
    copy.dataset.copyHandle = m.handle || ''
    foot.append(tag, copy)
    memberPop.append(top, p, foot)

    const r = memberBtn.getBoundingClientRect()

    memberPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 274, r.left - 80))}px`
    memberPop.style.top = `${r.bottom + 8 + 160 > window.innerHeight ? Math.max(12, r.top - 165) : r.bottom + 8}px`
    memberPop.hidden = false
  } catch {}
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

  showShellToast(`Copied ${handle}`)
}

savedIds = loadArray(SAVED_KEY, ['p-news-1', 'p-blog-1'])

document.addEventListener('click', (e) => {
  const memberPop = document.getElementById('home-member-pop')

  if (
    memberPop &&
    !memberPop.hidden &&
    !memberPop.contains(e.target as Node)
  ) {
    hideMemberPop()
  }
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideMemberPop()
  }
})

window.addEventListener('resize', moveGlider, { passive: true })

updateGreeting()
syncSavedUI()
requestAnimationFrame(() => requestAnimationFrame(moveGlider))
