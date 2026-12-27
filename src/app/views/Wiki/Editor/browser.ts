export function handleSuggestClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:click', { detail: ev }))
}

export function selectEditorPane(ev: Event): void {
  const pane = (ev.currentTarget as HTMLElement | null)?.dataset.editorPane
  if (!pane) return
  document.dispatchEvent(
    new CustomEvent('wiki:select-editor-pane', { detail: { pane } })
  )
}

export function wrapMarkdown(ev: Event): void {
  const tok = (ev.currentTarget as HTMLElement | null)?.dataset.mdWrap
  if (!tok) return
  document.dispatchEvent(
    new CustomEvent('wiki:wrap-markdown', { detail: { tok } })
  )
}

export function prefixMarkdownLine(ev: Event): void {
  const line = (ev.currentTarget as HTMLElement | null)?.dataset.mdLine
  if (!line) return
  document.dispatchEvent(
    new CustomEvent('wiki:prefix-markdown-line', { detail: { line } })
  )
}

export function insertMarkdownSnippet(ev: Event): void {
  const kind = (ev.currentTarget as HTMLElement | null)?.dataset.mdInsert
  if (!kind) return
  document.dispatchEvent(
    new CustomEvent('wiki:insert-markdown-snippet', { detail: { kind } })
  )
}

export function insertWikiLink(): void {
  document.dispatchEvent(new CustomEvent('wiki:insert-wiki-link'))
}

export function revertDraft(): void {
  document.dispatchEvent(new CustomEvent('wiki:revert-draft'))
}

export function showCommitModal(): void {
  document.dispatchEvent(new CustomEvent('wiki:open-commit-modal'))
}

export function updateDraftTitle(): void {
  document.dispatchEvent(new CustomEvent('wiki:update-draft-title'))
}

export function updateDraftBody(): void {
  document.dispatchEvent(new CustomEvent('wiki:update-draft-body'))
}
