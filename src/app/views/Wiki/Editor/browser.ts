import { openCommitModal } from '../browser.ts'

export function handleSuggestClick(_ev: Event): void {}

export function selectEditorPane(_ev: Event): void {}

export function wrapMarkdown(_ev: Event): void {}

export function prefixMarkdownLine(_ev: Event): void {}

export function insertMarkdownSnippet(_ev: Event): void {}

export function insertWikiLink(): void {}

export function revertDraft(): void {}

export function showCommitModal(): void {
  openCommitModal()
}

export function updateDraftTitle(): void {}

export function updateDraftBody(): void {}
