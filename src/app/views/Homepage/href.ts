import { getContext } from '#context'

export type HomeFilter =
  'all' | 'talk' | 'read' | 'gather' | 'editions'

export interface HomeQueryState {
  filter: HomeFilter
  q: string
}

const VALID_FILTERS = new Set<HomeFilter>([
  'all',
  'talk',
  'read',
  'gather',
  'editions'
])

export function parseHomeQuery(): HomeQueryState {
  const url = new URL(getContext().request.url)
  const sp = url.searchParams
  const raw = sp.get('filter') ?? 'all'
  const filter = VALID_FILTERS.has(raw as HomeFilter)
    ? (raw as HomeFilter)
    : 'all'

  return {
    filter,
    q: (sp.get('q') ?? '').trim()
  }
}

export function buildHomeHref(
  query: HomeQueryState,
  overrides: Partial<HomeQueryState> = {}
): string {
  const next: HomeQueryState = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.filter && next.filter !== 'all') {
    sp.set('filter', next.filter)
  }
  if (next.q) {
    sp.set('q', next.q)
  }

  const qs = sp.toString()
  return qs ? `/?${qs}` : '/'
}
