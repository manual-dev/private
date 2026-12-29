import { getContext } from '#context'
import * as browser from './browser.ts'
import Shell from '../Shell/index.tsx'
import { Window, WindowSidebar } from '../Window/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import {
  listMarketplaceBag,
  listMarketplaceListings,
  listSavedListingIds,
  readCompareIds
} from './api.ts'
import {
  buildMarketHref,
  describeActiveFilters
} from './href.ts'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { MarketQueryState } from './href.ts'
import type { Listing, MarketView } from './types.ts'

export function partitionListings(listings: Listing[]): {
  activeListings: Listing[]
  isoListings: Listing[]
} {
  return {
    activeListings: listings.filter((item) => item.mode !== 'iso'),
    isoListings: listings.filter((item) => item.mode === 'iso')
  }
}

export async function MarketLayout({
  activeView,
  basePath,
  query,
  count,
  children
}: {
  activeView: MarketView | 'detail'
  basePath: string
  query: MarketQueryState
  count: number
  children: unknown
}) {
  const [allListings, savedIds, bagItems] = await Promise.all([
    listMarketplaceListings(),
    listSavedListingIds(),
    listMarketplaceBag()
  ])
  const compareIds = readCompareIds(
    getContext().request.headers.get('cookie') ?? ''
  )
  const { activeListings, isoListings } = partitionListings(allListings)
  const activeFilters = describeActiveFilters(query)
  const filterBasePath =
    activeView === 'detail' ? '/marketplace' : basePath

  return (
    <Shell>
      <div
        class={css.root}
        id='marketplace-root'
        data-view={activeView}
        data-base-path={filterBasePath}
        data-mode={query.mode}
        data-category={query.category}
        data-city={query.city}
        data-fulfillment={query.fulfillment}
        data-sort={query.sort}
        data-currency={query.currency}
        data-below-typical={query.belowTypicalOnly ? 'true' : 'false'}
        data-obo={query.oboOnly ? 'true' : 'false'}
        data-search={query.search}
        onload={browser.setupMarketplace}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Marketplace sidebar'
              title='Marketplace'
              count={count}
              countId='mk-side-count'
            >
              <Sidebar
                activeListings={activeListings}
                isoCount={isoListings.length}
                savedCount={savedIds.length}
                bagCount={bagItems.length}
                compareCount={compareIds.length}
                activeView={activeView}
                basePath={filterBasePath}
                query={query}
              />
            </WindowSidebar>
          }
          header={
            <Topbar
              activeView={activeView}
              query={query}
              bagCount={bagItems.length}
            />
          }
        >
          {activeView !== 'detail' && activeFilters.length > 0 ? (
            <div
              class={css.filterRibbon}
              id='mk-filter-ribbon'
            >
              <span id='mk-filter-ribbon-label'>
                Filtered by: {activeFilters.join(' · ')}
              </span>
              <a
                href={buildMarketHref(filterBasePath, {
                  ...query,
                  mode: 'all',
                  category: 'all',
                  city: 'all',
                  fulfillment: 'all',
                  search: '',
                  belowTypicalOnly: false,
                  oboOnly: false,
                  seller: ''
                })}
                class={css.ribbonClear}
                id='mk-ribbon-clear-btn'
              >
                Clear
              </a>
            </div>
          ) : null}

          <section
            class={css.stage}
            id='mk-stage'
            aria-label='Marketplace listings'
          >
            {children}
          </section>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
