import { showShellToast } from '../Shell/browser.ts'
import * as homeCss from './style.css'

function safeAvatarUrl(raw: unknown): string {
  if (typeof raw !== 'string') {
    return ''
  }
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : ''
  } catch {
    return ''
  }
}

function hideMemberPop(): void {
  const memberPop = document.getElementById('home-member-pop')
  if (memberPop) {
    memberPop.hidden = true
  }
}

function renderMemberPop(detail: {
  member?: Record<string, unknown>
  left?: number
  top?: number
  bottom?: number
}): void {
  const memberPop = document.getElementById('home-member-pop')
  const m = detail.member
  if (!memberPop || !m) {
    return
  }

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

  const left = typeof detail.left === 'number' ? detail.left : 12
  const rectTop = typeof detail.top === 'number' ? detail.top : 12
  const rectBottom = typeof detail.bottom === 'number' ? detail.bottom : 12
  memberPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 274, left - 80))}px`
  memberPop.style.top = `${rectBottom + 8 + 160 > window.innerHeight ? Math.max(12, rectTop - 165) : rectBottom + 8}px`
  memberPop.hidden = false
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
  } catch {
    // Ignore clipboard failures in restricted environments.
  }
  showShellToast(`Copied ${handle}`)
}

export function setupHomepage(_event: Event): () => void {
  const controller = new AbortController()
  const { signal } = controller

  document.addEventListener(
    'home:open-member-card',
    (e) => {
      const custom = e as CustomEvent<{
        member?: Record<string, unknown>
        left?: number
        top?: number
        bottom?: number
      }>
      renderMemberPop(custom.detail ?? {})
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

  return () => {
    controller.abort()
  }
}
