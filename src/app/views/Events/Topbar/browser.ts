export function changeTimezone(ev: Event): void {
  const select = ev.currentTarget
  if (!(select instanceof HTMLSelectElement)) {
    return
  }

  const url = new URL(window.location.href)
  if (!select.value || select.value === 'UTC') {
    url.searchParams.delete('tz')
  } else {
    url.searchParams.set('tz', select.value)
  }
  window.location.assign(`${url.pathname}${url.search}`)
}

export function openHost(): void {
  document.dispatchEvent(new CustomEvent('events:open-host'))
}
