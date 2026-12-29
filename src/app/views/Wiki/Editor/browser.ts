import { openCommitModal } from '../browser.ts'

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
