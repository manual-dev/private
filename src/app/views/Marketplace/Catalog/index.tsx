import { Icon } from '#ui'
import * as marketplaceData from '../data.ts'
import { buildMarketHref, listingHref } from '../query.ts'
import * as catalogBrowser from './browser.ts'
import * as css from './style.css'

import type { Listing } from '../data.ts'
import type { MarketQueryState } from '../query.ts'

export function secondaryMetaLabel(item: Listing): string {
  if (item.mode === 'digital') {
    return 'Offline edition'
  }

  if (item.mode === 'iso') {
    return marketplaceData.CATEGORY_META[item.category].label
  }

  return marketplaceData.CONDITION_META[item.condition].label
}

export function ListingCard({
  item,
  query
}: {
  item: Listing
  query: MarketQueryState
}) {
  const priceInfo = marketplaceData.assessPrice(item, query.currency)
  const href = listingHref(item.id, query)
  const saved = marketplaceData.DEFAULT_SAVED.includes(item.id)

  return (
    <article class={css.card} data-listing-id={item.id}>
      <a
        href={href}
        class={css.cardMedia}
        aria-label={item.title}
      >
        <img
          src={item.images[0] ?? marketplaceData.LISTING_IMAGES.deskBox}
          alt={item.title}
          loading='lazy'
          referrerPolicy='no-referrer'
        />
      </a>
      <div class={css.cardBody}>
        <div class={css.cardEyebrow}>
          <span class={css.modeDot} data-mode={item.mode} />
          <span>{marketplaceData.MODE_META[item.mode].short}</span>
          <span aria-hidden='true'>·</span>
          <span>{secondaryMetaLabel(item)}</span>
          {item.city ? (
            <>
              <span aria-hidden='true'>·</span>
              <span>{item.city}</span>
            </>
          ) : null}
        </div>
        <h2 class={css.cardTitle}>
          <a href={href}>{item.title}</a>
        </h2>
        <p class={css.cardFlaw}>{item.flaws}</p>
        <div class={css.cardFoot}>
          <strong class={css.cardPrice}>
            {marketplaceData.formatListingPrice(item, query.currency)}
          </strong>
          {priceInfo.tone === 'good' ? (
            <span class={css.cardVerdict} data-tone='good'>
              Below typical
            </span>
          ) : item.obo ? (
            <span class={css.cardVerdict}>OBO</span>
          ) : null}
        </div>
        <div class={css.cardActions}>
          <button
            type='button'
            class={css.cardAct}
            data-active={saved ? 'true' : 'false'}
            data-toggle-save={item.id}
          >
            <Icon name='bookmark-simple' size={12} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type='button'
            class={css.cardAct}
            data-active='false'
            data-toggle-compare={item.id}
          >
            <Icon name='scales' size={12} />
            <span>Compare</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function Catalog({
  listings,
  query,
  totalActive,
  isoCount
}: {
  listings: Listing[]
  query: MarketQueryState
  totalActive: number
  isoCount: number
}) {
  const resetHref = buildMarketHref('/marketplace', {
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
    <div
      class={css.wrap}
      id='mk-browse-wrap'
      onclick={catalogBrowser.handleClick}
    >
      <header class={css.intro}>
        <div>
          <h1 id='mk-intro-title'>Community Marketplace</h1>
          <p id='mk-intro-sub'>
            Honest condition notes, fair-price checks, trades, and
            DRM-free digital work.
          </p>
        </div>
        <div id='mk-intro-stat'>
          {totalActive} active · {isoCount} wanted
        </div>
      </header>

      {listings.length > 0 ? (
        <div class={css.grid} id='mk-grid'>
          {listings.map((item) => (
            <ListingCard item={item} query={query} />
          ))}
        </div>
      ) : (
        <div class={css.empty} id='mk-empty'>
          <Icon name='storefront' size={24} />
          <h3>No listings match these filters</h3>
          <p>Try widening your category, city, or search text.</p>
          <a href={resetHref} class={css.ghostBtn}>
            Reset filters
          </a>
        </div>
      )}
    </div>
  )
}
