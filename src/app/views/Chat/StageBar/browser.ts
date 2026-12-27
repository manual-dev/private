let huddleTimer: number | undefined
let huddleSeconds = 0

function formatElapsed(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function setHuddleState(active: boolean): void {
  const root = document.getElementById('chat')
  const bar = document.getElementById('ch-huddle-bar')
  const btn = document.getElementById('ch-huddle-btn')
  const timerEl = document.getElementById('ch-huddle-timer')
  const titleEl = document.getElementById('ch-stage-title')
  const labelEl = document.getElementById('ch-huddle-label')

  if (root) {
    root.dataset.huddle = String(active)
  }

  if (bar) {
    bar.hidden = !active
  }

  if (btn) {
    btn.setAttribute('aria-pressed', String(active))
  }

  if (labelEl && titleEl) {
    labelEl.textContent = `Desk huddle in #${titleEl.textContent?.trim() ?? 'channel'}`
  }

  if (huddleTimer) {
    window.clearInterval(huddleTimer)
    huddleTimer = undefined
  }

  if (active) {
    huddleSeconds = 0

    if (timerEl) {
      timerEl.textContent = '00:00'
    }

    huddleTimer = window.setInterval(() => {
      huddleSeconds += 1

      if (timerEl) {
        timerEl.textContent = formatElapsed(huddleSeconds)
      }
    }, 1000)
    showToast('Joined desk huddle')
  } else {
    showToast('Left desk huddle')
  }
}

export function toggleHuddle(): void {
  const root = document.getElementById('chat')
  const active = root?.dataset.huddle === 'true'
  setHuddleState(!active)
}

export function leaveHuddle(): void {
  setHuddleState(false)
}

export function toggleMute(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const muted = btn.getAttribute('aria-pressed') !== 'true'
  btn.setAttribute('aria-pressed', String(muted))
  const label = btn.querySelector('span')

  if (label) {
    label.textContent = muted ? 'Muted' : 'Mic on'
  }
}

export function toggleDensity(event: Event): void {
  const btn = event.currentTarget
  const root = document.getElementById('chat')

  if (!(btn instanceof HTMLButtonElement) || !root) {
    return
  }

  const compact = root.dataset.density !== 'compact'
  root.dataset.density = compact ? 'compact' : 'balanced'
  btn.setAttribute('aria-pressed', String(compact))
  showToast(compact ? 'Compact density' : 'Balanced density')
}

export function toggleSearchBar(event: Event): void {
  const btn = event.currentTarget
  const bar = document.getElementById('ch-insearch-bar')
  const input = document.getElementById('ch-insearch-input')

  if (!bar) {
    return
  }

  const show = bar.hidden
  bar.hidden = !show

  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', String(show))
  }

  if (show && input instanceof HTMLInputElement) {
    input.focus()
  }
}

export function closeSearchBar(): void {
  const bar = document.getElementById('ch-insearch-bar')
  const btn = document.getElementById('ch-search-toggle-btn')
  const input = document.getElementById('ch-insearch-input')

  if (bar) {
    bar.hidden = true
  }

  if (btn instanceof HTMLButtonElement) {
    btn.setAttribute('aria-pressed', 'false')
  }

  if (input instanceof HTMLInputElement) {
    input.value = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
}

export function filterMessages(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const q = input.value.trim().toLowerCase()
  const countEl = document.getElementById('ch-insearch-count')
  let matches = 0

  for (const msg of document.querySelectorAll<HTMLElement>('[data-msg-id]')) {
    const ok = !q || (msg.textContent?.toLowerCase().includes(q) ?? false)
    msg.hidden = !ok

    if (ok) {
      matches += 1
    }
  }

  if (countEl) {
    countEl.textContent = q ? `${matches} match${matches === 1 ? '' : 'es'}` : ''
  }
}

export function dismissCatchup(): void {
  const bar = document.getElementById('ch-catchup-bar')

  if (bar) {
    bar.hidden = true
  }
}
