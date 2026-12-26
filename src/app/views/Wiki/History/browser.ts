import { getRevisionBody } from '../data.ts'
import {
  activeWiki,
  getActivePage,
  renderDiff,
  saveState,
  showToast,
  syncView,
  todayIso
} from '../browser.ts'

export function selectDiffMode(ev: Event): void {
  const rt = activeWiki
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset
    .diffMode as 'unified' | 'side' | undefined
  if (!rt || !mode) {
    return
  }
  rt.diffMode = mode
  renderDiff(rt)
}

export function restoreRevision(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  if (!page || !rt.diffFromId) {
    return
  }
  const restoredBody = getRevisionBody(page, rt.diffFromId)
  const lastRev = page.revisions[page.revisions.length - 1]
  if (lastRev && !lastRev.body) {
    lastRev.body = page.body
  }
  const nextNum = page.revisions.length + 1
  page.body = restoredBody
  page.updatedAt = todayIso()
  page.revisions.push({
    id: `r${nextNum}`,
    date: todayIso(),
    authorId: rt.currentUserId,
    note: `Restored from ${rt.diffFromId}`,
    body: restoredBody
  })
  rt.diffToId = `r${nextNum}`
  saveState(rt)
  syncView(rt, true)
  showToast(rt, `Restored snapshot ${rt.diffFromId}`)
}

export function selectDiffFrom(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.diffFromId = (ev.currentTarget as HTMLSelectElement).value
  renderDiff(rt)
}

export function selectDiffTo(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.diffToId = (ev.currentTarget as HTMLSelectElement).value
  renderDiff(rt)
}
