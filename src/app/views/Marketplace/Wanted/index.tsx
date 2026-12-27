import { Icon } from '#ui'
import * as catalogBrowser from '../Catalog/browser.ts'
import * as catalogCss from '../Catalog/style.css'
import * as marketplaceData from '../data.ts'
import { buildMarketHref, listingHref, parseMarketQuery } from '../query.ts'
import { getSeedPartition, MarketLayout } from '../shared.tsx'
import * as css from '../style.css'

export const route = '/marketplace/wanted'

export function MarketplaceWantedView() {
  const query = parseMarketQuery()
  const { activeListings, isoListings } = getSeedPartition()
  const listings = marketplaceData.filterAndSortListings(
    isoListings,
    { ...query, mode: 'all' },
    'iso'
  )
  const nowMs = new Date(marketplaceData.TODAY_REF_ISO).getTime()
  const resetHref = buildMarketHref('/marketplace/wanted', {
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
      activeView='iso'
      basePath='/marketplace/wanted'
      query={{ ...query, mode: 'all' }}
      count={listings.length}
    >
      <div
        class={catalogCss.wrap}
        id='mk-iso-wrap'
        onclick={catalogBrowser.handleClick}
      >
        <header class={catalogCss.intro}>
          <div>
            <h1 id='mk-intro-title'>Wanted (ISO) Board</h1>
            <p id='mk-intro-sub'>
              Tell the community what you need before buying new — trade,
              repair, or source directly.
            </p>
          </div>
          <div id='mk-intro-stat'>
            {activeListings.length} active · {isoListings.length} wanted
          </div>
        </header>

        {listings.length > 0 ? (
          <div class={catalogCss.isoList} id='mk-iso-list'>
            {listings.map((item) => {
              const seller = marketplaceData.SELLERS[item.sellerId]

              return (
                <article
                  class={catalogCss.isoCard}
                  data-listing-id={item.id}
                >
                  <a
                    href={listingHref(item.id, query)}
                    class={catalogCss.isoLink}
                  >
                    <div class={catalogCss.cardEyebrow}>
                      <span
                        class={catalogCss.modeDot}
                        data-mode='iso'
                      />
                      <span>
                        {marketplaceData.CATEGORY_META[item.category].label}
                      </span>
                      {item.city ? (
                        <>
                          <span aria-hidden='true'>·</span>
                          <span>{item.city}</span>
                        </>
                      ) : null}
                      <span aria-hidden='true'>·</span>
                      <span>{seller?.name ?? 'Member'}</span>
                      <span aria-hidden='true'>·</span>
                      <span>
                        {marketplaceData.formatRelativeTime(
                          item.postedAt,
                          nowMs
                        )}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </a>
                  <div class={catalogCss.isoSide}>
                    <strong>
                      {marketplaceData.formatListingPrice(
                        item,
                        query.currency
                      )}
                    </strong>
                    <button
                      type='button'
                      class={css.ghostBtn}
                      data-size='sm'
                      data-open-offer={`iso-reply:${item.id}`}
                    >
                      <Icon name='handshake' size={13} />
                      <span>I have this</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div class={catalogCss.empty} id='mk-empty'>
            <Icon name='magnifying-glass' size={24} />
            <h3>No wanted posts match these filters</h3>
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

export default MarketplaceWantedView
