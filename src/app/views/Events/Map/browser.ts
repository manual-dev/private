import { handleClick as handleEventsClick } from '../browser.ts'

export function handleClick(ev: Event): void {
  handleEventsClick(ev)
}

export function selectCity(_ev: Event): void {}
