import { getContext } from '#context'
import { Icon } from '#ui'
import {
  FALLBACK_LISTING_IMAGE,
  readCompareIds,
  toggleCompareListing,
  toggleSavedListing
} from '../api.ts'
import { CATEGORY_META, CONDITION_META, MODE_META } from '../meta.ts'
import { buildMarketHref, listingHref } from '../href.ts'
import { assessPrice, formatListingPrice } from '../utils.ts'
import * as css from './style.css'

import type { MarketQueryState } from '../href.ts'
import type { Listing } from '../types.ts'

export function secondaryMetaLabel(item: Listing): string {
  if (item.mode === 'digital') {
    return 'Offline edition'
  }

  if (item.mode === 'iso') {
    return CATEGORY_META[item.category].label
  }

  return CONDITION_META[item.condition].label
}

export function ListingCard({
  item,
  query,
  savedIds = [],
  compareIds
}: {
  item: Listing
  query: MarketQueryState
  savedIds?: string[]
  compareIds?: string[]
}) {
  const priceInfo = assessPrice(item, query.currency)
  const href = listingHref(item.id, query)
  const saved = savedIds.includes(item.id)
  const activeCompare = compareIds ?? readCompareIds(
    getContext().request.headers.get('cookie') ?? ''
  )
  const inCompare = activeCompare.includes(item.id)

  return (
    <article class={css.card} data-listing-id={item.id}>
      <a
        href={href}
        class={css.cardMedia}
        aria-label={item.title}
      >
        <img
          src={item.images[0] ?? FALLBACK_LISTING_IMAGE}
          alt={item.title}
          loading='lazy'
          referrerPolicy='no-referrer'
        />
      </a>
      <div class={css.cardBody}>
        <div class={css.cardEyebrow}>
          <span class={css.modeDot} data-mode={item.mode} />
          <span>{MODE_META[item.mode].short}</span>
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
            {formatListingPrice(item, query.currency)}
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
            action={toggleSavedListing}
            data={{ listingId: item.id }}
            class={css.cardAct}
            data-active={saved ? 'true' : 'false'}
          >
            <Icon name='bookmark-simple' size={12} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            action={toggleCompareListing}
            data={{ listingId: item.id }}
            class={css.cardAct}
            data-active={inCompare ? 'true' : 'false'}
            data-toggle-compare={item.id}
          >
            <Icon name='scales' size={12} />
            <span>{inCompare ? 'Comparing' : 'Compare'}</span>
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
  isoCount,
  savedIds
}: {
  listings: Listing[]
  query: MarketQueryState
  totalActive: number
  isoCount: number
  savedIds: string[]
}) {
  const resetHref = buildMarketHref('/marketplace', {
    ...query,
    mode: 'all',
    category: 'all',
    city: 'all',
    fulfillment: 'all',
    search: '',
    belowTypicalOnly: false,
    oboOnly: false,
    seller: ''
  })

  return (
    <div class={css.wrap} id='mk-browse-wrap'>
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
            <ListingCard item={item} query={query} savedIds={savedIds} />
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
