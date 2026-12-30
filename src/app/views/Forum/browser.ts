import { toggleWindowZen } from '../Window/browser.ts'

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

export function jumpToSolution(): void {
  const target = document.getElementById('accepted-solution')

  if (!target) {
    return
  }

  target.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

export function syncThreadScroll(event: Event): void {
  const scroller = event.currentTarget

  if (!(scroller instanceof HTMLElement)) {
    return
  }

  const bar = document.getElementById('fr-pane-bar')
  const progress = document.getElementById('fr-read-progress')
  const max = Math.max(
    1,
    scroller.scrollHeight - scroller.clientHeight
  )
  const pct = Math.min(
    100,
    Math.max(0, (scroller.scrollTop / max) * 100)
  )

  if (bar) {
    bar.dataset.scrolled = scroller.scrollTop > 48 ? 'true' : 'false'
  }

  if (progress) {
    progress.style.transform = `scaleX(${(pct / 100).toFixed(4)})`
    progress.style.opacity = scroller.scrollTop > 0 ? '1' : '0'
  }
}

export function setupForum(): () => void {
  const onJumpSolution = () => {
    jumpToSolution()
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === 'k'
    ) {
      event.preventDefault()
      document.dispatchEvent(new CustomEvent('forum:open-palette'))
      return
    }

    if (
      event.key === 'Escape' ||
      isTyping(event.target) ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    ) {
      return
    }

    const key = event.key.toLowerCase()

    if (key === 'f') {
      toggleWindowZen()
      return
    }

    if (key === 'h') {
      jumpToSolution()
      return
    }

    if (key === 'n') {
      event.preventDefault()
      document.dispatchEvent(new CustomEvent('forum:open-new-thread'))
    }
  }

  document.addEventListener('forum:jump-solution', onJumpSolution)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener(
      'forum:jump-solution',
      onJumpSolution
    )
    document.removeEventListener('keydown', onKeydown)
  }
}
