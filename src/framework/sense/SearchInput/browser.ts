export function clearSearchInput(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const wrap = btn.closest('[data-search-wrap]')
  const input = wrap?.querySelector('input')

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  input.value = ''
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.focus()
}
