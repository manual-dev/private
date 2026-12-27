import { PRESENCE_MOODS, QUICK_REACTIONS } from './LoungePane/data.ts'
import { CURRENT_USER_ID, MEMBERS } from './members.ts'
import { EMOJI_CATS, YT_PRESETS } from './Overlays/data.ts'
import { INITIAL_ROOMS } from './rooms.ts'

import type { HangoutsInitialPayload } from './types.ts'

export function formatTimestamp(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

export function parseTimestampToSec(token: string): number | null {
  const parts = token.trim().split(':').map((p) => Number(p))

  if (
    parts.length !== 2 ||
    parts.some((n) => !Number.isFinite(n) || n < 0) ||
    parts[1] >= 60
  ) {
    return null
  }

  return parts[0] * 60 + parts[1]
}

export function serializeInitialData(): string {
  const payload: HangoutsInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    members: MEMBERS,
    rooms: INITIAL_ROOMS,
    presets: YT_PRESETS,
    emojiCats: EMOJI_CATS,
    quickReactions: QUICK_REACTIONS,
    moods: PRESENCE_MOODS
  }

  return JSON.stringify(payload)
}
