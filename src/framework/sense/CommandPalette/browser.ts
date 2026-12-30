import {
  focusFirstControl,
  rememberOpener,
  restoreOpener
} from '../_internal/focus.ts'

export function openCommandPalette(id: string): void {
  const dialog = document.getElementById(id)

  if (!(dialog instanceof HTMLDialogElement) || dialog.open) {
    return
  }

  rememberOpener(dialog)
  dialog.showModal()
  focusFirstControl(dialog)
}

export function closeCommandPalette(event: Event): void {
  const target = event.target
  const current = event.currentTarget

  if (target instanceof HTMLDialogElement && target === current) {
    target.close()
    restoreOpener(target)
  }
}

export function handlePaletteOptionClick(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const dialog = btn.closest('dialog')

  if (dialog instanceof HTMLDialogElement && dialog.open) {
    dialog.close()
    restoreOpener(dialog)
  }

  const actionEvent = btn.dataset.palEvent

  if (actionEvent) {
    document.dispatchEvent(new CustomEvent(actionEvent))
    return
  }

  const action = btn.dataset.palAction

  if (action === 'toggle-player') {
    document.dispatchEvent(new CustomEvent('player:toggle'))
    return
  }

  if (action === 'themes') {
    window.location.href = '/themes'
  }
}

export function setupCommandPalette(this: HTMLElement): () => void {
  const dialog = this
  const openEvent = dialog.dataset.openEvent

  const open = () => {
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      rememberOpener(dialog)
      dialog.showModal()
      focusFirstControl(dialog)
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()

      if (dialog instanceof HTMLDialogElement && dialog.open) {
        dialog.close()
        restoreOpener(dialog)
      } else {
        open()
      }
    }
  }

  if (openEvent) {
    document.addEventListener(openEvent, open)
  }

  document.addEventListener('keydown', onKeydown)

  return () => {
    if (openEvent) {
      document.removeEventListener(openEvent, open)
    }

    document.removeEventListener('keydown', onKeydown)
  }
}

export function filterCommandPalette(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const listId = input.getAttribute('aria-controls')
  const list = listId ? document.getElementById(listId) : null

  if (!list) {
    return
  }

  const query = input.value.trim().toLowerCase()
  let activeSet = false

  for (const option of list.querySelectorAll<HTMLElement>(
    '[role="option"]'
  )) {
    const searchText = (
      option.dataset.palText ||
      option.textContent ||
      ''
    ).toLowerCase()
    const match = !query || searchText.includes(query)
    option.hidden = !match

    if (match && !activeSet) {
      option.setAttribute('aria-selected', 'true')
      input.setAttribute('aria-activedescendant', option.id)
      activeSet = true
    } else {
      option.setAttribute('aria-selected', 'false')
    }
  }

  if (!activeSet) {
    input.removeAttribute('aria-activedescendant')
  }
}

export function handlePaletteKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const listId = input.getAttribute('aria-controls')
  const list = listId ? document.getElementById(listId) : null

  if (!list) {
    return
  }

  const visible = [
    ...list.querySelectorAll<HTMLElement>(
      '[role="option"]:not([hidden])'
    )
  ]

  if (visible.length === 0) {
    return
  }

  const activeId = input.getAttribute('aria-activedescendant')
  const index = visible.findIndex((item) => item.id === activeId)

  if (
    event.key === 'ArrowDown' ||
    event.key === 'ArrowUp' ||
    event.key === 'Home' ||
    event.key === 'End'
  ) {
    event.preventDefault()
    let next = index

    if (event.key === 'ArrowDown') {
      next = (index + 1) % visible.length
    } else if (event.key === 'ArrowUp') {
      next = (index - 1 + visible.length) % visible.length
    } else if (event.key === 'Home') {
      next = 0
    } else {
      next = visible.length - 1
    }

    for (const [i, item] of visible.entries()) {
      item.setAttribute(
        'aria-selected',
        i === next ? 'true' : 'false'
      )
    }

    const chosen = visible[next]

    if (chosen) {
      input.setAttribute('aria-activedescendant', chosen.id)
      chosen.scrollIntoView({ block: 'nearest' })
    }
    return
  }

  if (event.key === 'Enter') {
    const chosen = index >= 0 ? visible[index] : visible[0]

    if (chosen) {
      event.preventDefault()
      chosen.click()
    }
  }
}
