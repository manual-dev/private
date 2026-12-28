import { getContext } from '#context'
import { Graph } from '../Graph/index.tsx'
import { WikiLayout } from '../layout.tsx'
import { listWikiPages } from '../queries.ts'

export const route = '/wiki/graph'

export async function WikiGraphPageView() {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const focusId = url.searchParams.get('focus') ?? ''
  const allPages = await listWikiPages()
  const focusPage = focusId
    ? (allPages.find((p) => p.id === focusId) ?? null)
    : null

  return (
    <WikiLayout activeView='graph' page={focusPage} routeMode>
      <Graph focusPage={focusPage} allPages={allPages} visible />
    </WikiLayout>
  )
}

export default WikiGraphPageView
