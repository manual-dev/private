import { slugify } from '../data.ts'
import {
  activeWiki,
  downloadFile,
  getActivePage,
  openNewPageModal,
  renderTopbar,
  saveState,
  showToast
} from '../browser.ts'

export function showNewPageModal(): void {
  if (activeWiki) {
    openNewPageModal(activeWiki)
  }
}

export function copyPageLink(): void {
  if (!activeWiki) {
    return
  }
  void navigator.clipboard
    ?.writeText(window.location.href)
    .catch(() => undefined)
  showToast(activeWiki, 'Link copied to clipboard')
}

export function togglePin(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.pinned = !page.pinned
    saveState(rt)
    renderTopbar(rt)
    showToast(
      rt,
      page.pinned
        ? 'Pinned to Overview'
        : 'Removed from pinned guides'
    )
  }
}

export function toggleFont(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.state.readerFont =
    rt.state.readerFont === 'serif' ? 'sans' : 'serif'
  saveState(rt)
  rt.root.dataset.readerFont = rt.state.readerFont
  renderTopbar(rt)
  showToast(
    rt,
    rt.state.readerFont === 'serif'
      ? 'Serif reading font enabled'
      : 'Sans-serif reading font enabled'
  )
}

export function exportMarkdown(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    downloadFile(
      `${slugify(page.title)}.md`,
      `# ${page.title}\n\n${page.body}\n`,
      'text/markdown'
    )
    showToast(rt, 'Markdown downloaded')
  }
}
