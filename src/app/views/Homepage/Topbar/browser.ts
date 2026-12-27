import { playPlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'
import { selectFilterTab as parentSelectFilterTab } from '../browser.ts'

export function toggleBrief(): void {
  playPlayer({ track: 0 })
  showShellToast('Playing morning briefing')
}

export function selectFilterTab(event: Event): void {
  parentSelectFilterTab(event)
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}
