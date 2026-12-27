import * as homeCss from '../style.css'
import * as css from './style.css'

const DONE_KEY = 'tempo_home_done_v1'

function readCookieArray(name: string): string[] | null {
  try {
    const entry = document.cookie
      .split('; ')
      .find((part) => part.startsWith(`${name}=`))
    if (!entry) return null
    const parsed = JSON.parse(decodeURIComponent(entry.slice(name.length + 1)))
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function loadArray(key: string, fallback: string[]): Set<string> {
  const fromCookie = readCookieArray('home_done')
  if (fromCookie) {
    return new Set(fromCookie)
  }
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')

    if (Array.isArray(raw)) {
      return new Set(raw)
    }
  } catch {}

  return new Set(fallback)
}

function saveArray(key: string, set: Set<string>): void {
  const list = [...set]
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {}
  document.cookie = `home_done=${encodeURIComponent(JSON.stringify(list))}; Path=/; Max-Age=31536000; SameSite=Lax`
}

function syncCatchupUI(doneIds: Set<string>): void {
  const catchupBadge = document.getElementById('home-catchup-badge')
  const catchupEmpty = document.getElementById('home-catchup-empty')
  let remaining = 0

  for (const el of document.querySelectorAll<HTMLElement>(
    `.${css.catchupItem}`
  )) {
    const isDone = doneIds.has(el.dataset.catchupId || '')

    if (el.hidden !== isDone) {
      el.hidden = isDone
    }

    if (!isDone) {
      remaining++
    }
  }

  if (catchupBadge) {
    const nextCount = String(remaining)
    const nextMuted = String(remaining === 0)
    if (catchupBadge.textContent?.trim() !== nextCount) {
      catchupBadge.textContent = nextCount
    }
    if (catchupBadge.dataset.muted !== nextMuted) {
      catchupBadge.dataset.muted = nextMuted
    }
  }

  if (catchupEmpty) {
    const nextHidden = remaining > 0
    if (catchupEmpty.hidden !== nextHidden) {
      catchupEmpty.hidden = nextHidden
    }
  }
}

export function selectAsideTab(event: Event): void {
  const btn = event.currentTarget as HTMLButtonElement
  const tab = btn.dataset.asideTab
  const catchupPanel = document.getElementById('ha-panel-catchup')
  const savedPanel = document.getElementById('ha-panel-saved')

  for (const b of document.querySelectorAll<HTMLButtonElement>(
    '[data-aside-tab]'
  )) {
    if (b === btn) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  }

  if (catchupPanel) {
    catchupPanel.hidden = tab !== 'catchup'
  }

  if (savedPanel) {
    savedPanel.hidden = tab !== 'saved'
  }
}

export function clearCatchup(): void {
  const doneIds = loadArray(DONE_KEY, [])
  for (const el of document.querySelectorAll<HTMLElement>(
    `.${css.catchupItem}`
  )) {
    if (el.dataset.catchupId) {
      doneIds.add(el.dataset.catchupId)
    }
  }

  saveArray(DONE_KEY, doneIds)
  syncCatchupUI(doneIds)
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'All caught up' }
    })
  )
}

export function markCatchupDone(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const id = btn.dataset.doneCatchup

  if (!id) {
    return
  }

  const doneIds = loadArray(DONE_KEY, [])
  doneIds.add(id)
  saveArray(DONE_KEY, doneIds)
  syncCatchupUI(doneIds)
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'Marked done' }
    })
  )
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleSavedList(event: Event): void {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-remove-saved]'
  )
  const id = btn?.dataset.removeSaved

  if (!id) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('homepage:remove-saved', { detail: { id } })
  )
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

    top.className = homeCss.hmpTop

    const img = document.createElement('img')

    img.src = m.avatar || ''
    img.alt = ''

    if (m.illus) {
      img.dataset.illus = 'true'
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

    foot.className = homeCss.hmpFoot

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

export function setupAside(_event: Event): void {
  syncCatchupUI(loadArray(DONE_KEY, []))
}
