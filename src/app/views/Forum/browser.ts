import { toggleWindowZen } from '../Window/browser.ts'
import { openNewThreadModal, openPalette } from './Overlays/browser.ts'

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
  const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight)
  const pct = Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))

  if (bar) {
    bar.dataset.scrolled = scroller.scrollTop > 48 ? 'true' : 'false'
  }

  if (progress) {
    progress.style.transform = `scaleX(${(pct / 100).toFixed(4)})`
    progress.style.opacity = scroller.scrollTop > 0 ? '1' : '0'
  }
}

export function setupForum(): () => void {
  const onKeydown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openPalette()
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
      toggleWindowZen()
      return
    }

    if (key === 'h') {
      jumpToSolution()
      return
    }

    if (key === 'n') {
      event.preventDefault()
      openNewThreadModal()
    }
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('keydown', onKeydown)
  }
}
