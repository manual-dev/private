import { Catalog } from './Catalog/index.tsx'
import {
  listMarketplaceListings,
  listSavedListingIds
} from './api.ts'
import { parseMarketQuery } from './href.ts'
import { MarketLayout, partitionListings } from './shared.tsx'
import { filterListings } from './utils.ts'

export const route = '/marketplace'

export async function MarketplaceView() {
  const query = parseMarketQuery()
  const [allListings, savedIds] = await Promise.all([
    listMarketplaceListings(query.sort),
    listSavedListingIds()
  ])
  const { activeListings, isoListings } = partitionListings(allListings)
  const sellerScoped = query.seller
    ? activeListings.filter((item) => item.sellerId === query.seller)
    : activeListings
  const listings = filterListings(sellerScoped, query, 'grid')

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
