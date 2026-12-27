import { playPlayer } from '../../Player/browser.ts'
import { showShellToast } from '../../Shell/browser.ts'

const RSVP_KEY = 'tempo_home_rsvp_v1'

let rsvped = false

function syncRsvp(): void {
  const rsvpBtn = document.getElementById('home-rsvp-btn')

  if (!rsvpBtn) {
    return
  }

  rsvpBtn.setAttribute('aria-pressed', String(rsvped))
  rsvpBtn.textContent = rsvped ? 'Going ✓' : 'RSVP going'
}

export function toggleRsvp(): void {
  rsvped = !rsvped

  try {
    localStorage.setItem(RSVP_KEY, String(rsvped))
  } catch {}

  syncRsvp()
  showShellToast(
    rsvped ? 'RSVP saved — Winter Tape Loops' : 'RSVP cleared'
  )
}

export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  playPlayer({ track: Number(btn.dataset.homePlay) || 0 })
  showShellToast('Playing in dock')
}

try {
  rsvped = localStorage.getItem(RSVP_KEY) === 'true'
} catch {}

syncRsvp()
