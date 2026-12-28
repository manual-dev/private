import { closeWindowDrawers } from '../../Window/browser.ts'
import { handleClick as handleBlogClick } from '../browser.ts'

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function handleClick(ev: Event): void {
  handleBlogClick(ev)
}
