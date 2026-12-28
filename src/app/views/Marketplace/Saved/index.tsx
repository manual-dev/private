import { ListingCard } from '../Catalog/index.tsx'
import * as catalogCss from '../Catalog/style.css'
import {
  listMarketplaceListings,
  listMarketplaceOffers,
  listSavedListingIds
} from '../queries.ts'
import { listingHref, parseMarketQuery } from '../query.ts'
import { MarketLayout } from '../shared.tsx'
import * as sidebarCss from '../Sidebar/style.css'
import * as css from '../style.css'
import { formatMoney } from '../utils.ts'

export const route = '/marketplace/saved'

export async function MarketplaceSavedView() {
  const query = parseMarketQuery()
  const [allListings, savedIds, offers] = await Promise.all([
    listMarketplaceListings(),
    listSavedListingIds(),
    listMarketplaceOffers()
  ])
  const savedSet = new Set(savedIds)
  const savedItems = allListings.filter((item) => savedSet.has(item.id))
  const byId = new Map(allListings.map((item) => [item.id, item]))

  return (
    <MarketLayout
      activeView='saved'
      basePath='/marketplace/saved'
      query={query}
      count={savedItems.length}
    >
      <div class={catalogCss.wrap} id='mk-saved-wrap'>
        <header class={catalogCss.intro}>
          <div>
            <h1 id='mk-intro-title'>Saved &amp; Activity</h1>
            <p id='mk-intro-sub'>
              Bookmarked listings, price checks, offers, and ISO replies in
              one place.
            </p>
          </div>
          <div id='mk-intro-stat'>
            {savedItems.length} saved · {offers.length} offers
          </div>
        </header>

        <div class={catalogCss.savedView} id='mk-saved-view'>
          <section class={sidebarCss.savedSec}>
            <div class={sidebarCss.secHead}>
              <span id='mk-saved-heading'>
                Saved listings ({savedItems.length})
              </span>
            </div>
            {savedItems.length > 0 ? (
              <div class={catalogCss.grid} id='mk-saved-grid'>
                {savedItems.map((item) => (
                  <ListingCard
                    item={item}
                    query={query}
                    savedIds={savedIds}
                  />
                ))}
              </div>
            ) : (
              <p class={css.hint}>No saved listings yet.</p>
            )}
          </section>

          <section class={sidebarCss.savedSec}>
            <div class={sidebarCss.secHead}>
              <span id='mk-offers-heading'>
                Offers &amp; replies ({offers.length})
              </span>
            </div>
            <div id='mk-offers-body'>
              {offers.length > 0 ? (
                <div class={css.qaList}>
                  {offers.map((offer) => {
                    const target = byId.get(offer.listingId)
                    return (
                      <div>
                        <p>{offer.text}</p>
                        <small>
                          {target ? (
                            <a href={listingHref(target.id, query)}>
                              {target.title}
                            </a>
                          ) : (
                            offer.listingId
                          )}
                          {' · '}
                          {offer.kind}
                          {offer.amountUsd
                            ? ` · ${formatMoney(offer.amountUsd, query.currency)}`
                            : ''}
                        </small>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p class={css.hint}>
                  Your sent offers, trade proposals, and ISO replies appear
                  here.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </MarketLayout>
  )
}

export default MarketplaceSavedView
