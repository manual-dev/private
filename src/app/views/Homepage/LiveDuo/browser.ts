const RSVP_KEY = 'tempo_home_rsvp_v1'

function readRsvp(): boolean {
  const entry = document.cookie
    .split('; ')
    .find((part) => part.startsWith('home_rsvp='))
  if (entry) {
    return entry.slice('home_rsvp='.length) === 'true'
  }
  return false
}

function syncRsvp(rsvped: boolean): void {
  const rsvpBtn = document.getElementById('home-rsvp-btn')

  if (!rsvpBtn) {
    return
  }

  const nextPressed = String(rsvped)
  if (rsvpBtn.getAttribute('aria-pressed') !== nextPressed) {
    rsvpBtn.setAttribute('aria-pressed', nextPressed)
  }
  const nextLabel = rsvped ? 'Going ✓' : 'RSVP going'
  if (rsvpBtn.textContent?.trim() !== nextLabel) {
    rsvpBtn.textContent = nextLabel
  }
}

export function toggleRsvp(): void {
  const rsvped = !readRsvp()

  document.cookie = `home_rsvp=${String(rsvped)}; Path=/; Max-Age=31536000; SameSite=Lax`

  syncRsvp(rsvped)
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: {
        message: rsvped
          ? 'RSVP saved — Winter Tape Loops'
          : 'RSVP cleared'
      }
    })
  )
}

export function playTrack(event: Event): void {
  const btn = event.currentTarget as HTMLElement

  document.dispatchEvent(
    new CustomEvent('player:play', {
      detail: { track: Number(btn.dataset.homePlay) || 0 }
    })
  )
  document.dispatchEvent(
    new CustomEvent('shell:toast', {
      detail: { message: 'Playing in dock' }
    })
  )
}

export function setupLiveDuo(_event: Event): void {
  syncRsvp(readRsvp())
}
