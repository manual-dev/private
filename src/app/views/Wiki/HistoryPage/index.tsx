import { getContext } from '#context'
import { History } from '../History/index.tsx'
import { WikiLayout, WikiNotFound } from '../layout.tsx'
import { getWikiPageById, listWikiMembers } from '../api.ts'

import type { WikiDiffMode } from '../History/index.tsx'

export const route = '/wiki/page/:id/history'

export async function WikiHistoryPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
  const url = new URL(ctx.request.url)
  const selectedFrom = url.searchParams.get('from') ?? ''
  const selectedTo = url.searchParams.get('to') ?? ''
  const diffMode: WikiDiffMode =
    url.searchParams.get('mode') === 'side' ? 'side' : 'unified'

  const [page, members] = await Promise.all([
    getWikiPageById(id),
    listWikiMembers()
  ])

  if (!page) {
    ctx.statusCode = 404
    return <WikiNotFound />
  }

  return (
    <WikiLayout activeView='diff' page={page} routeMode>
      <History
        page={page}
        members={members}
        visible
        selectedFrom={selectedFrom}
        selectedTo={selectedTo}
        diffMode={diffMode}
      />
    </WikiLayout>
  )
}

export default WikiHistoryPageView
