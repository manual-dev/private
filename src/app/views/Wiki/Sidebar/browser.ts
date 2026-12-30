export function openWikiPalette(): void {
  document.dispatchEvent(new CustomEvent('wiki:open-palette'))
}

export function toggleFolder(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const folder = btn?.closest<HTMLElement>('[data-folder]')
  const items = folder?.querySelector<HTMLElement>(
    '[data-folder-items]'
  )
  if (!btn || !items) {
    return
  }
  const expanded = btn.getAttribute('aria-expanded') !== 'false'
  btn.setAttribute('aria-expanded', expanded ? 'false' : 'true')
  items.hidden = expanded
}

export function filterTree(ev: Event): void {
  const input = ev.currentTarget as HTMLInputElement | null
  const q = (input?.value ?? '').trim().toLowerCase()
  const folders = document.querySelectorAll<HTMLElement>(
    '#wk-tree-list [data-folder]'
  )

  for (const folder of folders) {
    const links = folder.querySelectorAll<HTMLElement>(
      '[data-open-page]'
    )
    const items = folder.querySelector<HTMLElement>(
      '[data-folder-items]'
    )
    const btn = folder.querySelector<HTMLButtonElement>(
      '[data-toggle-folder]'
    )
    let visible = 0

    for (const link of links) {
      const hay = (link.textContent ?? '').toLowerCase()
      const show = !q || hay.includes(q)
      link.hidden = !show
      if (show) {
        visible += 1
      }
    }

    folder.hidden = q.length > 0 && visible === 0
    if (q.length > 0 && visible > 0 && items && btn) {
      items.hidden = false
      btn.setAttribute('aria-expanded', 'true')
    }
  }
}
