import { openCommitModal } from '../browser.ts'

export function handleSuggestClick(_ev: Event): void {}

export function selectEditorPane(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const pane = btn?.dataset.editorPane ?? 'split'
  const grid = document.getElementById('wk-ed-grid')
  if (grid) {
    grid.dataset.pane = pane
  }
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-editor-pane]')
  for (const entry of buttons) {
    entry.setAttribute('aria-pressed', entry === btn ? 'true' : 'false')
  }
}

export function wrapMarkdown(_ev: Event): void {}

export function prefixMarkdownLine(_ev: Event): void {}

export function insertMarkdownSnippet(_ev: Event): void {}

export function insertWikiLink(): void {}

export function revertDraft(): void {}

export function showCommitModal(): void {
  const titleEl = document.getElementById('wk-ed-title')
  const bodyEl = document.getElementById('wk-ed-body')
  const cmTitle = document.getElementById('wk-cm-title')
  const cmBody = document.getElementById('wk-cm-body')

  if (titleEl instanceof HTMLInputElement && cmTitle instanceof HTMLInputElement) {
    cmTitle.value = titleEl.value
  }
  if (bodyEl instanceof HTMLTextAreaElement && cmBody instanceof HTMLInputElement) {
    cmBody.value = bodyEl.value
  }

  openCommitModal()
}

export function updateDraftTitle(): void {}

export function updateDraftBody(): void {}
