import {
  STORAGE_KEY,
  activeWiki,
  clonePages,
  getActivePage,
  handleChange as handleWikiChange,
  handleClick as handleWikiClick,
  openHome,
  openPage,
  renderAside,
  saveState,
  showToast,
  syncView,
  todayIso
} from '../browser.ts'
import { slugify } from '../data.ts'

import type { WikiPage } from '../data.ts'

export function closeDrawers(): void {
  window.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleClick(ev: Event): void {
  handleWikiClick(ev)
}

export function handleChange(ev: Event): void {
  handleWikiChange(ev)
}

export function selectAsideTab(ev: Event): void {
  const rt = activeWiki
  const tab = (ev.currentTarget as HTMLElement | null)?.dataset
    .asideTab as 'outline' | 'links' | undefined
  if (!rt || !tab) {
    return
  }
  rt.asideTab = tab
  renderAside(rt)
}

export function verifyPage(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (page) {
    page.status = 'verified'
    page.updatedAt = todayIso()
    saveState(rt)
    syncView(rt, true)
    showToast(rt, 'Marked verified today')
  }
}

export function duplicatePage(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page) {
    return
  }
  const baseId = slugify(`${page.title} copy`)
  let id = baseId
  let n = 2
  while (rt.state.pages.some((p) => p.id === id)) {
    id = `${baseId}-${n}`
    n += 1
  }
  const copy: WikiPage = {
    ...page,
    id,
    title: `${page.title} (Copy)`,
    status: 'draft',
    pinned: false,
    updatedAt: todayIso(),
    isCustom: true,
    revisions: [
      {
        id: 'r1',
        date: todayIso(),
        authorId: rt.currentUserId,
        note: `Duplicated from "${page.title}"`,
        body: page.body
      }
    ]
  }
  rt.state.pages.push(copy)
  saveState(rt)
  openPage(rt, copy.id, 'edit')
  showToast(rt, 'Page duplicated')
}

export function printPage(): void {
  window.print()
}

export function deletePage(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page || rt.state.pages.length <= 1) {
    return
  }
  if (rt.confirmDeleteId !== page.id) {
    rt.confirmDeleteId = page.id
    if (rt.confirmDeleteTimer !== null) {
      window.clearTimeout(rt.confirmDeleteTimer)
    }
    rt.confirmDeleteTimer = window.setTimeout(() => {
      rt.confirmDeleteId = null
      renderAside(rt)
    }, 3500)
    renderAside(rt)
    return
  }
  rt.state.pages = rt.state.pages.filter((p) => p.id !== page.id)
  rt.confirmDeleteId = null
  saveState(rt)
  openHome(rt)
  showToast(rt, `Deleted "${page.title}"`)
}

export function resetVault(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  if (!rt.confirmReset) {
    rt.confirmReset = true
    if (rt.confirmResetTimer !== null) {
      window.clearTimeout(rt.confirmResetTimer)
    }
    rt.confirmResetTimer = window.setTimeout(() => {
      rt.confirmReset = false
      renderAside(rt)
    }, 3500)
    renderAside(rt)
    return
  }
  rt.confirmReset = false
  rt.state = {
    pages: clonePages(rt.seedPages),
    collapsedFolders: [],
    readerFont: 'sans'
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // WHY: Storage may be blocked in restricted browsing contexts.
  }
  openHome(rt)
  showToast(rt, 'Local edits reset to defaults')
}
