import { showShellToast } from '../Shell/browser.ts'
import * as pulseCss from './Pulse/style.css'

let activeFilter = 'all'

function applyFilters(): void {
  const pulseList = document.getElementById('home-pulse-list')
  if (!pulseList) return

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
    if (show) visible++
  }

  if (pulseCount) {
    pulseCount.textContent = `${visible} ${visible === 1 ? 'update' : 'updates'}`
  }
  if (pulseEmpty) {
    pulseEmpty.hidden = visible > 0
  }
}

function hideMemberPop(): void {
  const memberPop = document.getElementById('home-member-pop')
  if (memberPop) {
    memberPop.hidden = true
  }
}

export function setActiveFilter(filter: string): void {
  if (!filter) return
  activeFilter = filter
  applyFilters()
}

export function filterFeed(): void {
  applyFilters()
}

export async function handleMemberCard(event: Event): Promise<void> {
  const btn = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-copy-handle]'
  )
  if (!btn) return

  const handle = btn.dataset.copyHandle || ''
  try {
    await navigator.clipboard.writeText(handle)
  } catch {}
  showShellToast(`Copied ${handle}`)
}

export function setupHomepage(_event: Event): () => void {
  const controller = new AbortController()
  const { signal } = controller
  activeFilter = 'all'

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
