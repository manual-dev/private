import { activeHangouts, hgGetRoom, hgJumpToSec } from '../browser.ts'

export function seekWithKeyboard(ev: Event): void {
  const rt = activeHangouts
  if (!rt) return
  const kev = ev as KeyboardEvent
  const { els, state } = rt
  const r = hgGetRoom(state)
  if (kev.key === 'ArrowRight') {
    kev.preventDefault()
    hgJumpToSec(els, state, r.elapsedSec + 15)
  } else if (kev.key === 'ArrowLeft') {
    kev.preventDefault()
    hgJumpToSec(els, state, r.elapsedSec - 15)
  }
}
