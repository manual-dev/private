import { getContext } from '#context'
import { SEED_PAGES } from '../data.ts'
import { Graph } from '../Graph/index.tsx'
import { WikiLayout } from '../layout.tsx'

export const route = '/wiki/graph'

export function WikiGraphPageView() {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const focusId = url.searchParams.get('focus') ?? ''
  const focusPage = focusId
    ? (SEED_PAGES.find((p) => p.id === focusId) ?? null)
    : null

  return (
    <WikiLayout activeView='graph' page={focusPage} routeMode>
      <Graph focusPage={focusPage} allPages={SEED_PAGES} visible />
    </WikiLayout>
  )
}

export default WikiGraphPageView
