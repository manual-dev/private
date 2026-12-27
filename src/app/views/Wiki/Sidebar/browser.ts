import {
  activeWiki,
  downloadFile,
  handleClick as handleWikiClick,
  openPalette,
  renderSidebar,
  selectView as selectWikiView,
  showHome as showWikiHome,
  showToast,
  todayIso
} from '../browser.ts'

export function closeDrawers(): void {
  window.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function showHome(): void {
  showWikiHome()
}

export function selectView(ev: Event): void {
  selectWikiView(ev)
}

export function handleClick(ev: Event): void {
  handleWikiClick(ev)
}

export function showPalette(): void {
  if (activeWiki) {
    openPalette(activeWiki)
  }
}

export function exportVault(): void {
  if (!activeWiki) {
    return
  }
  const bundle = {
    schema: 'wiki-vault-v2',
    exportedAt: new Date().toISOString(),
    pages: activeWiki.state.pages
  }
  downloadFile(
    `wiki-backup-${todayIso()}.json`,
    JSON.stringify(bundle, null, 2),
    'application/json'
  )
  showToast(activeWiki, 'Backup JSON downloaded')
}

export function searchTree(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.treeQuery = (ev.currentTarget as HTMLInputElement).value
  renderSidebar(rt)
}
