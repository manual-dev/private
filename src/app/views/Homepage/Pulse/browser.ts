import {
  playTrack as parentPlayTrack,
  toggleSaved as parentToggleSaved
} from '../browser.ts'

export function playTrack(event: Event): void {
  parentPlayTrack(event)
}

export function toggleSaved(event: Event): void {
  parentToggleSaved(event)
}
