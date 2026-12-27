import {
  activeWiki,
  closeCommitModal,
  closeNewPageModal,
  closePalette,
  el,
  getActivePage,
  handleClick as handleWikiClick,
  openPage,
  renderAside,
  renderPaletteList,
  renderSidebar,
  renderTopbar,
  saveState,
  showToast,
  todayIso
} from '../browser.ts'
import { PAGE_TEMPLATES, slugify } from '../data.ts'

import type { WikiPage, WikiStatus, WikiTemplateId } from '../data.ts'

export function handleClick(ev: Event): void {
  handleWikiClick(ev)
}

export function hideNewPageModal(): void {
  if (activeWiki) {
    closeNewPageModal(activeWiki)
  }
}

export function hideCommitModal(): void {
  if (activeWiki) {
    closeCommitModal(activeWiki)
  }
}

export function dismissNewPageModal(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closeNewPageModal(activeWiki)
  }
}

export function dismissCommitModal(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closeCommitModal(activeWiki)
  }
}

export function dismissPalette(ev: Event): void {
  if (activeWiki && ev.target === ev.currentTarget) {
    closePalette(activeWiki)
  }
}

export function filterPalette(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  rt.paletteIndex = 0
  renderPaletteList(rt, (ev.currentTarget as HTMLInputElement).value)
}

export function createPage(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  ev.preventDefault()
  const titleIn = el<HTMLInputElement>(rt, 'wk-np-title')
  const folderSel = el<HTMLSelectElement>(rt, 'wk-np-folder')
  const statusSel = el<HTMLSelectElement>(rt, 'wk-np-status')
  const tplSel = el<HTMLSelectElement>(rt, 'wk-np-template')
  const title = titleIn?.value.trim() ?? ''
  if (!title) {
    titleIn?.focus()
    return
  }
  const tplId = (tplSel?.value ?? 'blank') as WikiTemplateId
  const template = PAGE_TEMPLATES[tplId] ?? PAGE_TEMPLATES.blank
  const baseId = slugify(title)
  let id = baseId
  let n = 2
  while (rt.state.pages.some((p) => p.id === id)) {
    id = `${baseId}-${n}`
    n += 1
  }
  const newPage: WikiPage = {
    id,
    title,
    folder: folderSel?.value ?? rt.folders[0] ?? 'Start Here',
    authorId: rt.currentUserId,
    status: (statusSel?.value ?? 'draft') as WikiStatus,
    pinned: false,
    banner: '',
    updatedAt: todayIso(),
    isCustom: true,
    body: template.body,
    revisions: [
      {
        id: 'r1',
        date: todayIso(),
        authorId: rt.currentUserId,
        note: `Created from ${template.label}`,
        body: template.body
      }
    ]
  }
  rt.state.pages.push(newPage)
  saveState(rt)
  closeNewPageModal(rt)
  openPage(rt, newPage.id, 'edit')
  showToast(rt, `Created "${title}"`)
}

export function saveRevision(ev: Event): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  ev.preventDefault()
  const page = getActivePage(rt)
  const noteIn = el<HTMLInputElement>(rt, 'wk-cm-note')
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const note = noteIn?.value.trim() ?? ''
  if (!page || !note) {
    noteIn?.focus()
    return
  }
  if (rt.autosaveTimer !== null) {
    window.clearTimeout(rt.autosaveTimer)
    rt.autosaveTimer = null
  }
  const nextTitle = titleIn?.value.trim() || page.title
  const nextBody = bodyIn?.value ?? page.body
  const lastRev = page.revisions[page.revisions.length - 1]
  if (lastRev && !lastRev.body) {
    lastRev.body = rt.editorBaselineBody
  }
  const nextRevId = `r${page.revisions.length + 1}`
  page.title = nextTitle
  page.body = nextBody
  page.updatedAt = todayIso()
  page.revisions.push({
    id: nextRevId,
    date: todayIso(),
    authorId: rt.currentUserId,
    note,
    body: nextBody
  })
  rt.editorBaselineTitle = nextTitle
  rt.editorBaselineBody = nextBody
  rt.editorDirty = false
  rt.diffFromId = lastRev?.id ?? nextRevId
  rt.diffToId = nextRevId
  saveState(rt)
  closeCommitModal(rt)
  renderSidebar(rt)
  renderTopbar(rt)
  renderAside(rt)
  const stateEl = el(rt, 'wk-ed-state')
  if (stateEl) {
    stateEl.textContent = `Saved ${nextRevId}`
  }
  showToast(rt, `Saved revision ${nextRevId}`)
}
