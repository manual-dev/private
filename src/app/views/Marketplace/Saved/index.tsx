import * as catalogBrowser from '../Catalog/browser.ts'
import { ListingCard } from '../Catalog/index.tsx'
import * as catalogCss from '../Catalog/style.css'
import * as marketplaceData from '../data.ts'
import { parseMarketQuery } from '../query.ts'
import { MarketLayout } from '../shared.tsx'
import * as sidebarCss from '../Sidebar/style.css'
import * as css from '../style.css'

export const route = '/marketplace/saved'

export function MarketplaceSavedView() {
  const query = parseMarketQuery()
  const savedSet = new Set(marketplaceData.DEFAULT_SAVED)
  const savedItems = marketplaceData.SEED_LISTINGS.filter((item) =>
    savedSet.has(item.id)
  )

  return (
    <MarketLayout
      activeView='saved'
      basePath='/marketplace/saved'
      query={query}
      count={savedItems.length}
    >
      <div
        class={catalogCss.wrap}
        id='mk-saved-wrap'
        onclick={catalogBrowser.handleClick}
      >
        <header class={catalogCss.intro}>
          <div>
            <h1 id='mk-intro-title'>Saved &amp; Activity</h1>
            <p id='mk-intro-sub'>
              Bookmarked listings, price checks, offers, and ISO replies in
              one place.
            </p>
          </div>
          <div id='mk-intro-stat'>
            {savedItems.length} saved · 0 offers
          </div>
        </header>

        <div class={catalogCss.savedView} id='mk-saved-view'>
          <section class={sidebarCss.savedSec}>
            <div class={sidebarCss.secHead}>
              <span id='mk-saved-heading'>
                Saved listings ({savedItems.length})
              </span>
            </div>
            <div class={catalogCss.grid} id='mk-saved-grid'>
              {savedItems.map((item) => (
                <ListingCard item={item} query={query} />
              ))}
            </div>
          </section>

          <section class={sidebarCss.savedSec}>
            <div class={sidebarCss.secHead}>
              <span id='mk-offers-heading'>Offers &amp; replies (0)</span>
            </div>
            <div id='mk-offers-body'>
              <p class={css.hint}>
                Your sent offers, trade proposals, and ISO replies appear
                here.
              </p>
            </div>
          </section>
        </div>
      </div>
    </MarketLayout>
  )
}

export default MarketplaceSavedView
