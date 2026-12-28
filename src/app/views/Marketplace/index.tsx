import { Catalog } from './Catalog/index.tsx'
import {
  listMarketplaceListings,
  listSavedListingIds
} from './queries.ts'
import { parseMarketQuery } from './query.ts'
import { MarketLayout, partitionListings } from './shared.tsx'
import { filterAndSortListings } from './utils.ts'

export const route = '/marketplace'

export async function MarketplaceView() {
  const query = parseMarketQuery()
  const [allListings, savedIds] = await Promise.all([
    listMarketplaceListings(),
    listSavedListingIds()
  ])
  const { activeListings, isoListings } = partitionListings(allListings)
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
        savedIds={savedIds}
      />
    </MarketLayout>
  )
}

export default MarketplaceView
