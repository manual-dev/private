import { getContext } from '#context'

import { WikiLayout } from '../layout.tsx'

export const route = '/wiki/page/:id/edit'

export function WikiEditPageView() {
  const ctx = getContext()
  return (
    <WikiLayout
      mode='edit'
      pageId={ctx.params.id ?? ''}
    />
  )
}

export default WikiEditPageView
