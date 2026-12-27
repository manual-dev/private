import { playPlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'
import { setActiveFilter } from '../browser.ts'

export function toggleBrief(): void {
  playPlayer({ track: 0 })
  showShellToast('Playing morning briefing')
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

  setActiveFilter(btn.dataset.homeFilter || 'all')
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}
