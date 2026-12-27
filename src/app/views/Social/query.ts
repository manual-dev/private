import { getContext } from '#context'
import { MEMBER_LIST } from './data.ts'

import type { SocialMember } from './data.ts'

export type SocialTab = 'for-you' | 'following' | 'media' | 'saved'

export interface SocialQueryState {
  tab: SocialTab
  topic: string
  q: string
}

const VALID_TABS = new Set<SocialTab>([
  'for-you',
  'following',
  'media',
  'saved'
])

export function parseSocialQuery(
  defaultTab: SocialTab = 'for-you'
): SocialQueryState {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const sp = url.searchParams

  const rawTab = sp.get('tab') ?? defaultTab
  const tab = VALID_TABS.has(rawTab as SocialTab)
    ? (rawTab as SocialTab)
    : defaultTab

  return {
    tab,
    topic: (sp.get('topic') ?? '').trim().toLowerCase(),
    q: (sp.get('q') ?? '').trim()
  }
}

export function socialTabHref(tab: SocialTab): string {
  if (tab === 'saved') {
    return '/social/saved'
  }
  if (tab === 'following') {
    return '/social?tab=following'
  }
  if (tab === 'media') {
    return '/social?tab=media'
  }
  return '/social'
}

export function buildSocialHref(
  query: SocialQueryState,
  overrides: Partial<SocialQueryState> = {},
  basePath = '/social'
): string {
  const next: SocialQueryState = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (basePath === '/social' && next.tab && next.tab !== 'for-you') {
    sp.set('tab', next.tab)
  }
  if (next.topic) {
    sp.set('topic', next.topic)
  }
  if (next.q) {
    sp.set('q', next.q)
  }

  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function socialPostHref(id: string): string {
  return `/social/post/${encodeURIComponent(id)}`
}

function stripLeadingAt(value: string): string {
  return value.startsWith('@') ? value.slice(1) : value
}

export function socialProfileHref(handleOrId: string): string {
  const clean = stripLeadingAt(handleOrId).toLowerCase()
  return `/social/profile/${encodeURIComponent(clean)}`
}

export function findMemberByHandleOrId(
  raw: string
): SocialMember | undefined {
  const cleaned = stripLeadingAt(decodeURIComponent(raw)).toLowerCase()
  return MEMBER_LIST.find(
    (m) =>
      stripLeadingAt(m.handle).toLowerCase() === cleaned ||
      m.id.toLowerCase() === cleaned
  )
}
