import { closeWindowDrawers } from '../../Window/browser.ts'
import * as homeCss from '../style.css'

function safeAvatarUrl(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : ''
  } catch {
    return ''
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

export function closeDrawers(): void {
  closeWindowDrawers()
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

    memberPop.textContent = ''

    const top = document.createElement('div')
    top.className = homeCss.hmpTop

    const img = document.createElement('img')
    img.src = safeAvatarUrl(m.avatar)
    img.alt = ''
    if (m.illus) {
      img.dataset.illus = 'true'
    }

    const meta = document.createElement('div')
    const strong = document.createElement('strong')
    strong.textContent = String(m.name || '')

    const sub = document.createElement('span')
    sub.textContent = `${String(m.handle || '')} · ${String(m.role || '')}`
    meta.append(strong, sub)
    top.append(img, meta)

    const p = document.createElement('p')
    p.textContent = String(m.note || '')

    const foot = document.createElement('div')
    foot.className = homeCss.hmpFoot

    const tag = document.createElement('span')
    tag.textContent = 'Compact card · opt-out'

    const copy = document.createElement('button')
    copy.type = 'button'
    copy.textContent = 'Copy handle'
    copy.dataset.copyHandle = String(m.handle || '')
    foot.append(tag, copy)
    memberPop.append(top, p, foot)

    const r = memberBtn.getBoundingClientRect()
    memberPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 274, r.left - 80))}px`
    memberPop.style.top = `${r.bottom + 8 + 160 > window.innerHeight ? Math.max(12, r.top - 165) : r.bottom + 8}px`
    memberPop.hidden = false
  } catch {}
}
