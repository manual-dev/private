export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:click', { detail: ev }))
}

export function handleChange(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:change', { detail: ev }))
}

export function selectAsideTab(ev: Event): void {
  const tab = (ev.currentTarget as HTMLElement | null)?.dataset.asideTab
  if (!tab) return
  document.dispatchEvent(
    new CustomEvent('wiki:select-aside-tab', { detail: { tab } })
  )
}

export function verifyPage(): void {
  document.dispatchEvent(new CustomEvent('wiki:verify-page'))
}

export function duplicatePage(): void {
  document.dispatchEvent(new CustomEvent('wiki:duplicate-page'))
}

export function printPage(): void {
  window.print()
}

export function deletePage(): void {
  document.dispatchEvent(new CustomEvent('wiki:delete-page'))
}

export function resetVault(): void {
  document.dispatchEvent(new CustomEvent('wiki:reset-vault'))
}
