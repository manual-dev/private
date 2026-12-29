export function printPage(): void {
  window.print()
}

export function selectAsideTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const tab = btn?.dataset.asideTab
  if (!tab) {
    return
  }

  const outline = document.getElementById('wk-aside-outline')
  const links = document.getElementById('wk-aside-links')
  if (outline) {
    outline.hidden = tab !== 'outline'
  }
  if (links) {
    links.hidden = tab !== 'links'
  }

  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-aside-tab]')
  for (const el of tabs) {
    el.setAttribute('aria-pressed', el === btn ? 'true' : 'false')
  }
}

export function submitMetaForm(ev: Event): void {
  const select = ev.currentTarget as HTMLSelectElement | null
  select?.form?.requestSubmit()
}

export function createMissingPage(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const title = btn?.dataset.createMissing ?? ''
  const titleInput = document.getElementById('wk-np-title')
  const modal = document.getElementById('wk-new-modal')
  if (titleInput instanceof HTMLInputElement && title) {
    titleInput.value = title
  }
  if (modal) {
    modal.hidden = false
  }
}
