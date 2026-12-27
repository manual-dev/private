import { handleClick as parentHandleClick } from '../browser.ts'

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleClick(ev: Event): void {
  parentHandleClick(ev)
}
