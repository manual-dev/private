import { closeWindowDrawers } from '../../Window/browser.ts'
import { openWikiPalette } from '../browser.ts'

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function showHome(): void {}

export function selectView(_ev: Event): void {}

export function handleClick(_ev: Event): void {}

export function showPalette(): void {
  openWikiPalette()
}

export function exportVault(): void {}

export function searchTree(_ev: Event): void {}
