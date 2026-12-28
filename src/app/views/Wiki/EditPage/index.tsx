import { getContext } from '#context'
import { Editor } from '../Editor/index.tsx'
import { WikiLayout, WikiNotFound } from '../layout.tsx'
import { getWikiPageById, listWikiPages } from '../queries.ts'

export const route = '/wiki/page/:id/edit'

export async function WikiEditPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
  const [page, allPages] = await Promise.all([
    getWikiPageById(id),
    listWikiPages()
  ])

  if (!page) {
    ctx.statusCode = 404
    return <WikiNotFound />
  }

  return (
    <WikiLayout activeView='edit' page={page} routeMode>
      <Editor page={page} allPages={allPages} visible />
    </WikiLayout>
  )
}

export default WikiEditPageView
