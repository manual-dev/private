import { loadTrack } from '../audio.ts'

const POPOVER_MARGIN = 10
const POPOVER_MAX_WIDTH = 284
const MOBILE_BREAKPOINT = 560

export function closeTrackPopover(): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')

  if (pop) {
    pop.hidden = true
  }

  trigger?.setAttribute('aria-expanded', 'false')
}

export function positionTrackPopover(): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')

  if (!pop || !trigger || window.innerWidth <= MOBILE_BREAKPOINT) {
    if (pop) {
      pop.style.left = ''
      pop.style.bottom = ''
    }
    return
  }

  const rect = trigger.getBoundingClientRect()
  const left = Math.max(
    POPOVER_MARGIN,
    Math.min(window.innerWidth - POPOVER_MAX_WIDTH, rect.left)
  )
  const bottom = Math.max(
    12,
    window.innerHeight - rect.top + POPOVER_MARGIN
  )

  pop.style.left = `${left}px`
  pop.style.bottom = `${bottom}px`
}

export function toggleTrackPopover(event: Event): void {
  event.stopPropagation()

  const trigger = event.currentTarget
  const pop = document.getElementById('player-popover')
  if (!(trigger instanceof HTMLElement) || !pop) {
    return
  }

  const willOpen = pop.hidden
  pop.hidden = !willOpen
  trigger.setAttribute('aria-expanded', String(willOpen))

  if (willOpen) {
    positionTrackPopover()
  }
}

export function pickTrack(event: Event): void {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }

  const btn = target.closest<HTMLElement>('[data-track-idx]')
  const idx = btn ? Number(btn.dataset.trackIdx) : Number.NaN
  if (!Number.isFinite(idx)) {
    return
  }

  loadTrack(idx, true)
  closeTrackPopover()
}

export function handlePopoverOutsideClick(event: Event): void {
  const pop = document.getElementById('player-popover')
  const trigger = document.getElementById('player-track-trigger')
  if (!pop || pop.hidden) {
    return
  }

  const target = event.target
  if (
    target instanceof Node &&
    (pop.contains(target) || trigger?.contains(target))
  ) {
    return
  }

  closeTrackPopover()
}

export function handlePopoverResize(): void {
  const pop = document.getElementById('player-popover')
  if (pop && !pop.hidden) {
    positionTrackPopover()
  }
}
