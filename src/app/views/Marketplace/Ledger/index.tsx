import { Icon } from '#ui'
import { secondaryMetaLabel } from '../Catalog/index.tsx'
import * as catalogCss from '../Catalog/style.css'
import * as marketplaceData from '../data.ts'
import {
  buildMarketHref,
  listingHref,
  parseMarketQuery
} from '../query.ts'
import { getSeedPartition, MarketLayout } from '../shared.tsx'

export const route = '/marketplace/ledger'

export function MarketplaceLedgerView() {
  const query = parseMarketQuery()
  const { activeListings, isoListings } = getSeedPartition()
  const listings = marketplaceData.filterAndSortListings(
    activeListings,
    query,
    'list'
  )
  const nowMs = new Date(marketplaceData.TODAY_REF_ISO).getTime()
  const resetHref = buildMarketHref('/marketplace/ledger', {
    ...query,
    mode: 'all',
    category: 'all',
    city: 'all',
    fulfillment: 'all',
    search: '',
    belowTypicalOnly: false,
    oboOnly: false
  })

  return (
    <MarketLayout
      activeView='list'
      basePath='/marketplace/ledger'
      query={query}
      count={listings.length}
    >
      <div class={catalogCss.wrap} id='mk-ledger-wrap'>
        <header class={catalogCss.intro}>
          <div>
            <h1 id='mk-intro-title'>Marketplace Ledger</h1>
            <p id='mk-intro-sub'>
              Compact classifieds view with upfront flaws and fair-price
              benchmarks.
            </p>
          </div>
          <div id='mk-intro-stat'>
            {activeListings.length} active · {isoListings.length} wanted
          </div>
        </header>

        {listings.length > 0 ? (
          <div class={catalogCss.ledger} id='mk-ledger'>
            {listings.map((item) => {
              const assess = marketplaceData.assessPrice(
                item,
                query.currency
              )
              const priceNote =
                assess.tone === 'good'
                  ? 'Below typical'
                  : item.obo
                    ? 'OBO'
                    : item.fulfillment.includes('digital')
                      ? 'Instant download'
                      : 'Fixed'

              return (
                <a
                  href={listingHref(item.id, query)}
                  class={catalogCss.ledgerRow}
                  data-listing-id={item.id}
                >
                  <div class={catalogCss.ledgerThumb}>
                    <img
                      src={
                        item.images[0] ??
                        marketplaceData.LISTING_IMAGES.deskBox
                      }
                      alt=''
                      loading='lazy'
                      referrerPolicy='no-referrer'
                    />
                  </div>
                  <div class={catalogCss.ledgerMain}>
                    <div class={catalogCss.cardEyebrow}>
                      <span
                        class={catalogCss.modeDot}
                        data-mode={item.mode}
                      />
                      <span>
                        {marketplaceData.MODE_META[item.mode].short}
                      </span>
                      <span aria-hidden='true'>·</span>
                      <span>{secondaryMetaLabel(item)}</span>
                      {item.city ? (
                        <>
                          <span aria-hidden='true'>·</span>
                          <span>{item.city}</span>
                        </>
                      ) : null}
                      <span aria-hidden='true'>·</span>
                      <span>
                        {marketplaceData.formatRelativeTime(
                          item.postedAt,
                          nowMs
                        )}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.flaws}</p>
                  </div>
                  <div class={catalogCss.ledgerPrice}>
                    <strong>
                      {marketplaceData.formatListingPrice(
                        item,
                        query.currency
                      )}
                    </strong>
                    <small data-tone={assess.tone}>{priceNote}</small>
                  </div>
                </a>
              )
            })}
          </div>
        ) : (
          <div class={catalogCss.empty} id='mk-empty'>
            <Icon name='list' size={24} />
            <h3>No listings match these filters</h3>
            <p>Try widening your category, city, or search text.</p>
            <a href={resetHref} class={catalogCss.ghostBtn}>
              Reset filters
            </a>
          </div>
        )}
      </div>
    </MarketLayout>
  )
}

export default MarketplaceLedgerView
