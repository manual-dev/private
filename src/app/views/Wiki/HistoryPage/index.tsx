import { getContext } from '#context'
import { SEED_PAGES } from '../data.ts'
import { History } from '../History/index.tsx'
import { WikiLayout, WikiNotFound } from '../layout.tsx'

export const route = '/wiki/page/:id/history'

export function WikiHistoryPageView() {
  const ctx = getContext()
  const id = ctx.params.id ?? ''
  const page = SEED_PAGES.find((p) => p.id === id)

  if (!page) {
    ctx.statusCode = 404
    return <WikiNotFound />
  }

  return (
    <WikiLayout activeView='diff' page={page} routeMode>
      <History page={page} visible />
    </WikiLayout>
  )
}

export default WikiHistoryPageView
