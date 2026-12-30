export function toggleCompactPref(event: Event): void {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) {
    return
  }
  const url = new URL(window.location.href)
  if (input.checked) {
    url.searchParams.set('compact', 'true')
  } else {
    url.searchParams.delete('compact')
  }
  window.location.assign(`${url.pathname}${url.search}`)
}

export function setupPrefsPopover(): () => void {
  const onToggle = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ top?: number; left?: number }>
    ).detail
    const pop = document.getElementById('hg-prefs-popover')
    if (!pop) {
      return
    }
    const show = pop.hidden
    pop.hidden = !show
    if (show) {
      if (typeof detail?.top === 'number') {
        pop.style.top = `${detail.top}px`
      }
      if (typeof detail?.left === 'number') {
        pop.style.left = `${detail.left}px`
      }
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      const pop = document.getElementById('hg-prefs-popover')
      if (pop && !pop.hidden) {
        pop.hidden = true
      }
    }
  }

  document.addEventListener('hangouts:toggle-prefs', onToggle)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('hangouts:toggle-prefs', onToggle)
    document.removeEventListener('keydown', onKeydown)
  }
}
