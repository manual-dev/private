import { getContext } from '#context'

export type ChatNavFilter = 'all' | 'unread' | 'mentions' | 'saved'
export type ChatPanel = 'thread' | 'decisions' | 'files' | 'people'
export type ChatDensity = 'balanced' | 'compact'

export interface ChatQueryState {
  filter: ChatNavFilter
  panel: ChatPanel
  thread: string
  q: string
  msgq: string
  density: ChatDensity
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

  const density: ChatDensity =
    sp.get('density') === 'compact' ? 'compact' : 'balanced'

  return {
    filter,
    panel,
    thread: (sp.get('thread') ?? '').trim(),
    q: (sp.get('q') ?? '').trim(),
    msgq: (sp.get('msgq') ?? '').trim(),
    density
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
  if (next.msgq) {
    sp.set('msgq', next.msgq)
  }
  if (next.density === 'compact') {
    sp.set('density', 'compact')
  }

  const base = `/chat/${encodeURIComponent(convId)}`
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}
