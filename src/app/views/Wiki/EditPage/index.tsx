import { getContext } from '#context'
import { SEED_PAGES } from '../data.ts'
import { Editor } from '../Editor/index.tsx'
import { WikiLayout, WikiNotFound } from '../layout.tsx'

export const route = '/wiki/page/:id/edit'

export function WikiEditPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
  const page = SEED_PAGES.find((p) => p.id === id)

  if (!page) {
    ctx.statusCode = 404
    return <WikiNotFound />
  }

  return (
    <WikiLayout activeView='edit' page={page} routeMode>
      <Editor page={page} allPages={SEED_PAGES} visible />
    </WikiLayout>
  )
}

export default WikiEditPageView
