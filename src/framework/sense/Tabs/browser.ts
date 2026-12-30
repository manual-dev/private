function activateTab(tab: HTMLElement, list: HTMLElement): void {
  const root = list.closest('[data-sense-tabs]')
  const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')]
  const targetId = tab.getAttribute('aria-controls')

  for (const item of tabs) {
    const selected = item === tab
    item.setAttribute('aria-selected', String(selected))
    item.tabIndex = selected ? 0 : -1
  }

  if (root) {
    for (const panel of root.querySelectorAll<HTMLElement>(
      '[role="tabpanel"]'
    )) {
      panel.hidden = panel.id !== targetId
    }
  }
}

export function handleTabClick(event: Event): void {
  const tab = event.currentTarget

  if (!(tab instanceof HTMLElement)) {
    return
  }

  const list = tab.closest('[role="tablist"]')

  if (list instanceof HTMLElement) {
    activateTab(tab, list)
  }
}

export function handleTabKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  const tab = event.currentTarget

  if (!(tab instanceof HTMLElement)) {
    return
  }

  const list = tab.closest('[role="tablist"]')

  if (!(list instanceof HTMLElement)) {
    return
  }

  const tabs = [
    ...list.querySelectorAll<HTMLElement>(
      '[role="tab"]:not([disabled])'
    )
  ]
  const index = tabs.indexOf(tab)

  if (index === -1 || tabs.length === 0) {
    return
  }

  let next = index

  if (event.key === 'ArrowRight') {
    next = (index + 1) % tabs.length
  } else if (event.key === 'ArrowLeft') {
    next = (index - 1 + tabs.length) % tabs.length
  } else if (event.key === 'Home') {
    next = 0
  } else if (event.key === 'End') {
    next = tabs.length - 1
  } else {
    return
  }

  event.preventDefault()
  const chosen = tabs[next]

  if (chosen) {
    activateTab(chosen, list)
    chosen.focus()
  }
}
