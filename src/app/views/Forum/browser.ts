function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tag = target.tagName

  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

function jumpToSolution(): void {
  const target = document.getElementById('accepted-solution')

  if (!target) {
    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function stepThread(delta: number): void {
  const queue = document.getElementById('fr-queue')

  if (!queue) {
    return
  }

  const rows = Array.from(
    queue.querySelectorAll<HTMLAnchorElement>('a[data-thread-id]')
  ).filter((row) => !row.hidden)

  if (!rows.length) {
    return
  }

  const currentIdx = rows.findIndex((row) => row.dataset.active === 'true')
  const nextIdx =
    currentIdx < 0
      ? 0
      : (currentIdx + delta + rows.length) % rows.length

  rows[nextIdx]?.click()
}

export function syncThreadScroll(event: Event): void {
  const scroller = event.currentTarget

  if (!(scroller instanceof HTMLElement)) {
    return
  }

  const bar = document.getElementById('fr-pane-bar')
  const progress = document.getElementById('fr-read-progress')
  const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight)
  const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))

  if (bar) {
    bar.dataset.scrolled = scroller.scrollTop > 48 ? 'true' : 'false'
  }

  if (progress) {
    progress.style.width = `${pct.toFixed(1)}%`
  }
}

export function setupForum(): () => void {
  const onJumpSolution = () => {
    jumpToSolution()
  }

  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      document.dispatchEvent(new CustomEvent('forum:open-palette'))
      return
    }

    if (event.key === 'Escape') {
      const palette = document.getElementById('fr-palette')
      const modal = document.getElementById('fr-new-thread-modal')
      const react = document.getElementById('fr-react-popover')
      const alt = document.getElementById('fr-alt-popover')

      if (palette && !palette.hidden) {
        palette.hidden = true
      }

      if (modal && !modal.hidden) {
        modal.hidden = true
      }

      if (react && !react.hidden) {
        react.hidden = true
      }

      if (alt && !alt.hidden) {
        alt.hidden = true
      }

      return
    }

    if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) {
      return
    }

    const key = event.key.toLowerCase()

    if (key === 'f') {
      const next = document.getElementById('window')?.dataset.zen !== 'true'
      document.dispatchEvent(
        new CustomEvent('window:toggle-zen', { detail: { zen: next } })
      )
      return
    }

    if (key === 'h') {
      jumpToSolution()
      return
    }

    if (key === 'n') {
      event.preventDefault()
      document.dispatchEvent(new CustomEvent('forum:open-new-thread'))
      return
    }

    if (key === 'arrowdown' || key === 'j') {
      event.preventDefault()
      stepThread(1)
      return
    }

    if (key === 'arrowup' || key === 'k') {
      event.preventDefault()
      stepThread(-1)
    }
  }

  document.addEventListener('forum:jump-solution', onJumpSolution)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('forum:jump-solution', onJumpSolution)
    document.removeEventListener('keydown', onKeydown)
  }
}
