import { playPlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'

export function toggleBrief(): void {
  playPlayer({ track: 0 })
  showShellToast('Playing morning briefing')
}
