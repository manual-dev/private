export function navigateHistoryDiff(): void {
  const fromEl = document.getElementById('wk-diff-from')
  const toEl = document.getElementById('wk-diff-to')
  const url = new URL(window.location.href)

  if (fromEl instanceof HTMLSelectElement && fromEl.value) {
    url.searchParams.set('from', fromEl.value)
  }
  if (toEl instanceof HTMLSelectElement && toEl.value) {
    url.searchParams.set('to', toEl.value)
  }

  window.location.assign(`${url.pathname}${url.search}`)
}
