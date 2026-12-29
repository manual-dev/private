import { getContext } from '#context'
import { Graph } from '../Graph/index.tsx'
import { WikiLayout } from '../layout.tsx'
import { listWikiPages } from '../api.ts'

export const route = '/wiki/graph'

export async function WikiGraphPageView() {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const focusId = url.searchParams.get('focus') ?? ''
  const rawScope = url.searchParams.get('scope')
  const allPages = await listWikiPages()
  const focusPage = focusId
    ? (allPages.find((p) => p.id === focusId) ?? null)
    : null
  const scope: 'global' | 'local' =
    rawScope === 'global' ? 'global' : focusPage ? 'local' : 'global'

  return (
    <WikiLayout activeView='graph' page={focusPage} routeMode>
      <Graph
        focusPage={focusPage}
        allPages={allPages}
        visible
        scope={scope}
      />
    </WikiLayout>
  )
}

export default WikiGraphPageView
