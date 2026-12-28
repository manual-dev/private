import { getContext } from '#context'
import { History } from '../History/index.tsx'
import { WikiLayout, WikiNotFound } from '../layout.tsx'
import { getWikiPageById, listWikiMembers } from '../queries.ts'

export const route = '/wiki/page/:id/history'

export async function WikiHistoryPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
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
      <History page={page} members={members} visible />
    </WikiLayout>
  )
}

export default WikiHistoryPageView
