function setHidden(id: string, hidden: boolean): void {
  const el = document.getElementById(id)

  if (el) {
    el.hidden = hidden
  }
}

export function handleClick(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const palLink = target.closest<HTMLAnchorElement>('[data-pal-link]')

  if (palLink) {
    setHidden('wk-palette', true)
    return
  }

  const palAction = target.closest<HTMLButtonElement>('[data-pal-action]')

  if (palAction?.dataset.palAction === 'new') {
    setHidden('wk-palette', true)
    setHidden('wk-new-modal', false)
  }
}

export function hideNewPageModal(): void {
  setHidden('wk-new-modal', true)
}

export function hideCommitModal(): void {
  setHidden('wk-commit-modal', true)
}

export function dismissNewPageModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    setHidden('wk-new-modal', true)
  }
}

export function dismissCommitModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    setHidden('wk-commit-modal', true)
  }
}

export function dismissPalette(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    setHidden('wk-palette', true)
  }
}

export function filterPalette(ev: Event): void {
  const q = (ev.currentTarget as HTMLInputElement).value.trim().toLowerCase()
  const items = document.querySelectorAll<HTMLElement>('#wk-pal-list [data-pal-text]')

  for (const item of items) {
    const hay = item.dataset.palText ?? ''
    item.hidden = q.length > 0 && !hay.includes(q)
  }
}

export function closeNewModalAfterSubmit(): void {
  setHidden('wk-new-modal', true)
}

export function closeCommitModalAfterSubmit(): void {
  setHidden('wk-commit-modal', true)
}
