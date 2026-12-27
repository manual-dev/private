import {
  activeWiki,
  el,
  getActivePage,
  handleClick,
  renderAside,
  renderSidebar,
  renderTopbar,
  saveState,
  showToast,
  todayIso,
  updateEditorPreview,
  updateSuggest
} from '../browser.ts'

function scheduleEditorAutosave(
  rt: NonNullable<typeof activeWiki>
): void {
  const page = getActivePage(rt)
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  const stateEl = el(rt, 'wk-ed-state')
  if (!page || !titleIn || !bodyIn) return

  rt.editorDirty = true
  if (stateEl) stateEl.textContent = 'Saving…'
  if (rt.autosaveTimer !== null) window.clearTimeout(rt.autosaveTimer)

  rt.autosaveTimer = window.setTimeout(() => {
    const target = getActivePage(rt)
    if (!target) return
    const nextTitle = titleIn.value.trim() || 'Untitled page'
    target.title = nextTitle
    target.body = bodyIn.value
    target.updatedAt = todayIso()
    saveState(rt)
    renderSidebar(rt)
    renderTopbar(rt)
    renderAside(rt)
    if (stateEl) stateEl.textContent = 'Saved locally'
    rt.autosaveTimer = null
  }, 260)
}

function insertAtSelection(
  textarea: HTMLTextAreaElement,
  before: string,
  after = '',
  placeholder = ''
): void {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = textarea.value.slice(start, end) || placeholder
  const replacement = `${before}${selected}${after}`
  textarea.setRangeText(replacement, start, end, 'end')
  textarea.focus()
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
}

export function handleSuggestClick(ev: Event): void {
  handleClick(ev)
}

export function selectEditorPane(ev: Event): void {
  const rt = activeWiki
  const pane = (ev.currentTarget as HTMLElement | null)?.dataset
    .editorPane as 'source' | 'split' | 'preview' | undefined
  if (!rt || !pane) {
    return
  }
  rt.editorPane = pane
  const grid = el(rt, 'wk-ed-grid')
  if (grid) {
    grid.dataset.pane = rt.editorPane
  }
  for (const b of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-editor-pane]'
  )) {
    b.setAttribute(
      'aria-pressed',
      b.dataset.editorPane === rt.editorPane ? 'true' : 'false'
    )
  }
}

export function wrapMarkdown(ev: Event): void {
  const rt = activeWiki
  const tok = (ev.currentTarget as HTMLElement | null)?.dataset.mdWrap
  if (!rt || !tok) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, tok, tok, 'text')
  }
}

export function prefixMarkdownLine(ev: Event): void {
  const rt = activeWiki
  const line = (ev.currentTarget as HTMLElement | null)?.dataset.mdLine
  if (!rt || !line) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, `\n${line}`, '', 'Heading')
  }
}

export function insertMarkdownSnippet(ev: Event): void {
  const rt = activeWiki
  const kind = (ev.currentTarget as HTMLElement | null)?.dataset
    .mdInsert
  if (!rt || !kind) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (!bodyIn) {
    return
  }
  if (kind === 'callout') {
    insertAtSelection(
      bodyIn,
      '\n> [!NOTE]\n> ',
      '\n',
      'Callout text'
    )
  } else if (kind === 'check') {
    insertAtSelection(bodyIn, '\n- [ ] ', '\n', 'Action item')
  } else if (kind === 'table') {
    insertAtSelection(
      bodyIn,
      '\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n'
    )
  }
}

export function insertWikiLink(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (bodyIn) {
    insertAtSelection(bodyIn, '[[', '', '')
    updateSuggest(rt)
  }
}

export function revertDraft(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  const page = getActivePage(rt)
  const titleIn = el<HTMLInputElement>(rt, 'wk-ed-title')
  const bodyIn = el<HTMLTextAreaElement>(rt, 'wk-ed-body')
  if (page && titleIn && bodyIn) {
    titleIn.value = rt.editorBaselineTitle
    bodyIn.value = rt.editorBaselineBody
    page.title = rt.editorBaselineTitle
    page.body = rt.editorBaselineBody
    rt.editorDirty = false
    saveState(rt)
    updateEditorPreview(rt)
    renderSidebar(rt)
    renderTopbar(rt)
    const stateEl = el(rt, 'wk-ed-state')
    if (stateEl) {
      stateEl.textContent = 'Reverted'
    }
    showToast(rt, 'Reverted unsaved changes')
  }
}

export function showCommitModal(): void {
  if (!activeWiki) {
    return
  }
  const modal = el(activeWiki, 'wk-commit-modal')
  const noteIn = el<HTMLInputElement>(activeWiki, 'wk-cm-note')
  if (!modal) return
  if (noteIn) noteIn.value = ''
  modal.hidden = false
  window.setTimeout(() => noteIn?.focus(), 20)
}

export function updateDraftTitle(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  updateEditorPreview(rt)
  scheduleEditorAutosave(rt)
}

export function updateDraftBody(): void {
  const rt = activeWiki
  if (!rt) {
    return
  }
  updateEditorPreview(rt)
  scheduleEditorAutosave(rt)
  updateSuggest(rt)
}
