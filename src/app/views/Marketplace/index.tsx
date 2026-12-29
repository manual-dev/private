import { MarketLayout } from './layout.tsx'

export const route = '/marketplace'

export async function MarketplaceView() {
  return <MarketLayout mode='grid' />
}

export default MarketplaceView
