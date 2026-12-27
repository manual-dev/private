import {
  handleClick as parentHandleClick,
  resetFilters as parentResetFilters
} from '../browser.ts'

export function handleClick(ev: Event): void {
  parentHandleClick(ev)
}

export function resetFilters(): void {
  parentResetFilters()
}
