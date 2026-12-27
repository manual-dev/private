import { getContext } from '#context'
import { MEMBERS } from './ContextPane/data.ts'
import { CHANNELS } from './ThreadList/data.ts'

export type ForumStatusFilter = 'all' | 'unread' | 'solved' | 'saved'
export type ForumSort = 'active' | 'top' | 'new'

export interface ForumQueryState {
  channel: string
  status: ForumStatusFilter
  sort: ForumSort
  q: string
  tag: string
  author: string
  member: string
}

const VALID_STATUSES = new Set<ForumStatusFilter>([
  'all',
  'unread',
  'solved',
  'saved'
])
const VALID_SORTS = new Set<ForumSort>(['active', 'top', 'new'])
const VALID_CHANNELS = new Set<string>(CHANNELS.map((c) => c.id))

export function parseForumQuery(): ForumQueryState {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const sp = url.searchParams

  const rawChannel = sp.get('channel') ?? 'all'
  const channel = VALID_CHANNELS.has(rawChannel) ? rawChannel : 'all'

  const rawStatus = sp.get('status') ?? 'all'
  const status = VALID_STATUSES.has(rawStatus as ForumStatusFilter)
    ? (rawStatus as ForumStatusFilter)
    : 'all'

  const rawSort = sp.get('sort') ?? 'active'
  const sort = VALID_SORTS.has(rawSort as ForumSort)
    ? (rawSort as ForumSort)
    : 'active'

  const rawMember = (sp.get('member') ?? '').trim()
  const member = rawMember && rawMember in MEMBERS ? rawMember : ''

  return {
    channel,
    status,
    sort,
    q: (sp.get('q') ?? '').trim(),
    tag: (sp.get('tag') ?? '').trim(),
    author: (sp.get('author') ?? '').trim(),
    member
  }
}

export function buildForumHref(
  query: ForumQueryState,
  overrides: Partial<ForumQueryState> = {},
  basePath = '/forum'
): string {
  const next: ForumQueryState = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.channel && next.channel !== 'all') {
    sp.set('channel', next.channel)
  }
  if (next.status && next.status !== 'all') {
    sp.set('status', next.status)
  }
  if (next.sort && next.sort !== 'active') {
    sp.set('sort', next.sort)
  }
  if (next.q) {
    sp.set('q', next.q)
  }
  if (next.tag) {
    sp.set('tag', next.tag)
  }
  if (next.author) {
    sp.set('author', next.author)
  }
  if (next.member) {
    sp.set('member', next.member)
  }

  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function forumThreadHref(
  id: string,
  query?: ForumQueryState
): string {
  const base = `/forum/${encodeURIComponent(id)}`
  return query ? buildForumHref(query, {}, base) : base
}
