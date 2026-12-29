import { playPlayer } from '../../Player/browser.ts'

export function toggleBrief(): void {
  playPlayer({ track: 0 })
}
