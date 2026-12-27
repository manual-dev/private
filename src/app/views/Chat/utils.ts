import { SAMPLE_PHOTOS, SLASH_COMMANDS } from './Composer/data.ts'
import { INITIAL_CONVERSATIONS } from './conversations.ts'
import { CURRENT_USER_ID, MEMBERS } from './members.ts'
import { PRESENCE_OPTIONS } from './NavPane/data.ts'
import { EMOJI_CATS, QUICK_EMOJIS } from './Overlays/data.ts'

import type { ChatInitialPayload } from './types.ts'

const INLINE_TOKEN_RE = /(`[^`]+`|@[a-z0-9_]+|#[a-z0-9-]+)/gi

export interface InlineToken {
  type: 'text' | 'code' | 'mention' | 'channel'
  value: string
}

export function tokenizeMessageText(text: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let lastIndex = 0
  INLINE_TOKEN_RE.lastIndex = 0
  let match = INLINE_TOKEN_RE.exec(text)

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    }

    const raw = match[0]

    if (raw.startsWith('`') && raw.endsWith('`') && raw.length > 2) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) })
    } else if (raw.startsWith('@')) {
      tokens.push({ type: 'mention', value: raw })
    } else if (raw.startsWith('#')) {
      tokens.push({ type: 'channel', value: raw })
    } else {
      tokens.push({ type: 'text', value: raw })
    }

    lastIndex = match.index + raw.length
    match = INLINE_TOKEN_RE.exec(text)
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) })
  }

  return tokens
}

export function formatTimeLabel(date: Date): string {
  let hours = date.getHours()
  const mins = String(date.getMinutes()).padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12

  if (hours === 0) {
    hours = 12
  }

  return `${hours}:${mins} ${suffix}`
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = String(Math.floor(safe / 60)).padStart(2, '0')
  const s = String(safe % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function slugifyChannelName(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function serializeInitialData(): string {
  const payload: ChatInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    members: MEMBERS,
    conversations: INITIAL_CONVERSATIONS,
    quickEmojis: QUICK_EMOJIS,
    emojiCats: EMOJI_CATS,
    samplePhotos: SAMPLE_PHOTOS,
    slashCommands: SLASH_COMMANDS,
    presenceOptions: PRESENCE_OPTIONS
  }

  return JSON.stringify(payload)
}
