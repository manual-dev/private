import { openHostModal } from '../browser.ts'

export function showHostModal(): void {
  openHostModal()
}

export function selectView(_ev: Event): void {}

export function prevPeriod(): void {}

export function nextPeriod(): void {}

export function jumpToToday(): void {}

export function changeTimezone(_ev: Event): void {}
