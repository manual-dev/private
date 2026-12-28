import { handleClick as handleMarketClick } from '../browser.ts'

export function handleClick(ev: Event): void {
  handleMarketClick(ev)
}

export function resetFilters(): void {}
