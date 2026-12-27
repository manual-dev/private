import { getContext } from '#context'
import { SEED_PAGES, getHealthStats } from './data.ts'
import { Home } from './Home/index.tsx'
import { WikiLayout } from './layout.tsx'

import type { WikiStatus } from './data.ts'

export const route = '/wiki'

export function WikiView() {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const rawStatus = url.searchParams.get('status')
  const statusFilter: WikiStatus | null =
    rawStatus === 'stale' || rawStatus === 'draft' ? rawStatus : null

  const health = getHealthStats(SEED_PAGES)
  const pinnedPages = SEED_PAGES.filter((p) => p.pinned)
  const stalePages = SEED_PAGES.filter((p) => p.status === 'stale')

  return (
    <WikiLayout activeView='home' routeMode={Boolean(statusFilter)}>
      <Home
        health={health}
        pinnedPages={pinnedPages}
        stalePages={stalePages}
        statusFilter={statusFilter}
        allPages={SEED_PAGES}
      />
    </WikiLayout>
  )
}

export default WikiView
