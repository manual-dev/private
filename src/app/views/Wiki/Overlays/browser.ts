export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:click', { detail: ev }))
}

export function hideNewPageModal(): void {
  document.dispatchEvent(new CustomEvent('wiki:close-new-page-modal'))
}

export function hideCommitModal(): void {
  document.dispatchEvent(new CustomEvent('wiki:close-commit-modal'))
}

export function dismissNewPageModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('wiki:close-new-page-modal'))
  }
}

export function dismissCommitModal(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('wiki:close-commit-modal'))
  }
}

export function dismissPalette(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('wiki:close-palette'))
  }
}

export function filterPalette(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('wiki:filter-palette', {
      detail: { query: (ev.currentTarget as HTMLInputElement).value }
    })
  )
}

export function createPage(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('wiki:create-page'))
}

export function saveRevision(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('wiki:save-revision'))
}
