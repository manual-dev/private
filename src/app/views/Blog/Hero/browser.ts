import { handleClick as parentHandleClick } from '../browser.ts'

export function handleClick(ev: Event): void {
  parentHandleClick(ev)
}
