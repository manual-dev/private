import { getContext } from '#context'

import { WikiLayout } from '../layout.tsx'

export const route = '/wiki/page/:id'

export function WikiReadPageView() {
  const ctx = getContext()
  return (
    <WikiLayout
      mode='read'
      pageId={ctx.params.id ?? ''}
    />
  )
}

export default WikiReadPageView
