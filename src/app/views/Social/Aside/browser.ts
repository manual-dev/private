import { closeWindowDrawers } from '../../Window/browser.ts'

export function closeProfile(): void {}

export function filterProfilePosts(): void {}

export function clearProfileFilter(): void {}

export function filterByTag(_ev: Event): void {}

export function searchFeed(_ev: Event): void {}

export function toggleFollow(_ev: Event): void {}

export function closeDrawers(): void {
  closeWindowDrawers()
}

export function openProfile(_ev: Event): void {}
