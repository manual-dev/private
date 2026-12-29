import { MarketLayout } from '../layout.tsx'

export const route = '/marketplace/ledger'

export async function MarketplaceLedgerView() {
  return <MarketLayout mode='list' />
}

export default MarketplaceLedgerView
