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

export function openMemberCard(event: Event): void {
  event.stopPropagation()

  const memberBtn = event.currentTarget as HTMLElement
  try {
    const member = JSON.parse(memberBtn.dataset.memberCard || '{}')
    const rect = memberBtn.getBoundingClientRect()
    document.dispatchEvent(
      new CustomEvent('home:open-member-card', {
        detail: {
          member,
          left: rect.left,
          top: rect.top,
          bottom: rect.bottom
        }
      })
    )
  } catch {
    // Ignore malformed member metadata.
  }
}
