import { showShellToast } from '../Shell/browser.ts'

function hideMemberPop(): void {
  const memberPop = document.getElementById('home-member-pop')
  if (memberPop) {
    memberPop.hidden = true
  }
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
