import { MarketLayout } from '../layout.tsx'

export const route = '/marketplace/saved'

export async function MarketplaceSavedView() {
  return <MarketLayout mode='saved' />
}

export default MarketplaceSavedView
