import { closeWindowDrawers } from '../../Window/browser.ts'

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function handleClick(_ev: Event): void {}

export function handleChange(_ev: Event): void {}

export function selectAsideTab(_ev: Event): void {}

export function verifyPage(): void {}

export function duplicatePage(): void {}

export function printPage(): void {
  window.print()
}

export function deletePage(): void {}

export function resetVault(): void {}
