import { openComposeDialog } from '../browser.ts'

export function openComposer(_ev: Event): void {
  openComposeDialog()
}

export function handleAcList(_ev: Event): void {}

export function updateInlineComposer(): void {}

export function handleInlineKeydown(_ev: Event): void {}

export function submitInlinePost(ev: Event): void {
  ev.preventDefault()
}
