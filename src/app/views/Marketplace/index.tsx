import { Catalog } from './Catalog/index.tsx'
import { filterAndSortListings } from './data.ts'
import { parseMarketQuery } from './query.ts'
import { getSeedPartition, MarketLayout } from './shared.tsx'

export const route = '/marketplace'

export function MarketplaceView() {
  const query = parseMarketQuery()
  const { activeListings, isoListings } = getSeedPartition()
  const listings = filterAndSortListings(activeListings, query, 'grid')

  return (
    <MarketLayout
      activeView='grid'
      basePath='/marketplace'
      query={query}
      count={listings.length}
    >
      <Catalog
        listings={listings}
        query={query}
        totalActive={activeListings.length}
        isoCount={isoListings.length}
      />
    </MarketLayout>
  )
}

export default MarketplaceView
