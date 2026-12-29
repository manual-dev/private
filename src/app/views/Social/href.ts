import { getContext } from '#context'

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
const LEADING_AT_RE = /^@/

export function parseSocialQuery(
  defaultTab: SocialTab = 'for-you'
): SocialQueryState {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const sp = url.searchParams
  const rawTab = (sp.get('tab') ?? defaultTab).toLowerCase()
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
  if (tab === 'for-you') {
    return '/social'
  }
  return `/social?tab=${encodeURIComponent(tab)}`
}

export function socialPostHref(id: string): string {
  return `/social/post/${encodeURIComponent(id)}`
}

export function socialProfileHref(handle: string): string {
  const clean = handle.replace(LEADING_AT_RE, '')
  return `/social/profile/${encodeURIComponent(clean)}`
}
