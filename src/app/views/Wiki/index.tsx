import { getContext } from '#context'
import { getHealthStats } from './graphDiff.ts'
import { Home } from './Home/index.tsx'
import { WikiLayout } from './layout.tsx'
import { listWikiMembers, listWikiPages } from './queries.ts'

import type { WikiStatus } from './types.ts'

export const route = '/wiki'

export async function WikiView() {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const rawStatus = url.searchParams.get('status')
  const statusFilter: WikiStatus | null =
    rawStatus === 'stale' || rawStatus === 'draft' ? rawStatus : null

  const [allPages, members] = await Promise.all([
    listWikiPages(),
    listWikiMembers()
  ])
  const health = getHealthStats(allPages)
  const pinnedPages = allPages.filter((p) => p.pinned)
  const stalePages = allPages.filter((p) => p.status === 'stale')

  return (
    <WikiLayout activeView='home' routeMode={Boolean(statusFilter)}>
      <Home
        health={health}
        pinnedPages={pinnedPages}
        stalePages={stalePages}
        statusFilter={statusFilter}
        allPages={allPages}
        members={members}
      />
    </WikiLayout>
  )
}

export default WikiView
