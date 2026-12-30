export function showTooltip(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const tipId = trigger.dataset.tooltipId
  const tip = tipId ? document.getElementById(tipId) : null

  if (!tip || typeof tip.showPopover !== 'function') {
    return
  }

  if (!tip.matches(':popover-open')) {
    try {
      tip.showPopover({ source: trigger })
    } catch {
      // Ignore if element is detached during navigation.
    }
  }
}

export function hideTooltip(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const tipId = trigger.dataset.tooltipId
  const tip = tipId ? document.getElementById(tipId) : null

  if (!tip || typeof tip.hidePopover !== 'function') {
    return
  }

  if (tip.matches(':popover-open')) {
    try {
      tip.hidePopover()
    } catch {
      // Ignore if already closed.
    }
  }
}

export function handleTooltipKeydown(event: Event): void {
  if (event instanceof KeyboardEvent && event.key === 'Escape') {
    hideTooltip(event)
  }
}
