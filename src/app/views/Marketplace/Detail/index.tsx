import { getContext } from '#context'

import { MarketLayout } from '../layout.tsx'

export const route = '/marketplace/item/:id'

export async function MarketplaceDetailView() {
  const ctx = getContext()
  return (
    <MarketLayout
      mode='detail'
      itemId={ctx.params.id ?? ''}
    />
  )
}

export default MarketplaceDetailView
