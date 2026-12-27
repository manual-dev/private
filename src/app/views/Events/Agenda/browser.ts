import {
  handleClick as handleEventsClick,
  resetFilters as resetEventsFilters
} from '../browser.ts'

export function handleClick(ev: Event): void {
  handleEventsClick(ev)
}

export function resetFilters(): void {
  resetEventsFilters()
}
