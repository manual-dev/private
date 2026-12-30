import { getContext } from '#context'

import { WikiLayout } from '../layout.tsx'

export const route = '/wiki/page/:id/history'

export function WikiHistoryPageView() {
  const ctx = getContext()
  return (
    <WikiLayout
      mode='diff'
      pageId={ctx.params.id ?? ''}
    />
  )
}

export default WikiHistoryPageView
