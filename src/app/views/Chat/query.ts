import { getContext } from '#context'
import { CURRENT_USER_ID, MEMBERS } from './data.ts'

import type { ChatConversation } from './data.ts'

export type ChatNavFilter = 'all' | 'unread' | 'mentions' | 'saved'
export type ChatPanel = 'thread' | 'decisions' | 'files' | 'people'

export interface ChatQueryState {
  filter: ChatNavFilter
  panel: ChatPanel
  thread: string
  q: string
}

const VALID_FILTERS = new Set<ChatNavFilter>([
  'all',
  'unread',
  'mentions',
  'saved'
])
const VALID_PANELS = new Set<ChatPanel>([
  'thread',
  'decisions',
  'files',
  'people'
])

export function parseChatQuery(): ChatQueryState {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const sp = url.searchParams

  const rawFilter = sp.get('filter') ?? 'all'
  const filter = VALID_FILTERS.has(rawFilter as ChatNavFilter)
    ? (rawFilter as ChatNavFilter)
    : 'all'

  const rawPanel = sp.get('panel') ?? 'thread'
  const panel = VALID_PANELS.has(rawPanel as ChatPanel)
    ? (rawPanel as ChatPanel)
    : 'thread'

  return {
    filter,
    panel,
    thread: (sp.get('thread') ?? '').trim(),
    q: (sp.get('q') ?? '').trim()
  }
}

export function buildChatHref(
  convId: string,
  query: ChatQueryState,
  overrides: Partial<ChatQueryState> = {}
): string {
  const next: ChatQueryState = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.filter && next.filter !== 'all') {
    sp.set('filter', next.filter)
  }
  if (next.panel && next.panel !== 'thread') {
    sp.set('panel', next.panel)
  }
  if (next.thread && next.panel === 'thread') {
    sp.set('thread', next.thread)
  }
  if (next.q) {
    sp.set('q', next.q)
  }

  const base = `/chat/${encodeURIComponent(convId)}`
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

export function matchesChatNavFilter(
  conv: ChatConversation,
  filter: ChatNavFilter,
  q: string
): boolean {
  const needle = q.trim().toLowerCase()
  if (needle) {
    const hay = `${conv.name} ${conv.topic}`.toLowerCase()
    if (!hay.includes(needle)) {
      return false
    }
  }
  if (filter === 'unread') {
    return conv.unread > 0
  }
  if (filter === 'mentions') {
    const meHandle =
      MEMBERS[CURRENT_USER_ID]?.handle.toLowerCase() ?? '@nina'
    return conv.messages.some(
      (m) =>
        m.mentionIds?.includes(CURRENT_USER_ID) ||
        m.text.toLowerCase().includes(meHandle) ||
        m.text.toLowerCase().includes('@nina')
    )
  }
  if (filter === 'saved') {
    return conv.messages.some((m) => m.bookmarked)
  }
  return true
}
