export function toggleBrief(): void {
  document.dispatchEvent(
    new CustomEvent('player:play', { detail: { track: 0 } })
  )
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'Playing morning briefing' }
    })
  )
}

export function selectFilterTab(event: Event): void {
  const btn = event.currentTarget as HTMLButtonElement
  const tabsWrap = document.getElementById('home-tabs')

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

  document.dispatchEvent(
    new CustomEvent('homepage:set-filter', {
      detail: { filter: btn.dataset.homeFilter || 'all' }
    })
  )
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}
