import { getContext } from '#context'
import { Icon } from '#ui'

import * as api from './api.ts'
import * as css from './style.css'

const FALLBACK_LISTING_IMAGE =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'

const CURRENCY_META: Record<
  string,
  { symbol: string; rate: number }
> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 }
}

const MODE_SHORT: Record<string, string> = {
  sale: 'Sale',
  trade: 'Trade',
  free: 'Free',
  digital: 'DRM-free',
  iso: 'ISO'
}

const CATEGORY_LABELS: Record<string, string> = {
  keyboards: 'Keyboards',
  audio: 'Audio',
  cameras: 'Cameras',
  displays: 'Displays',
  desk: 'Desk & Light',
  print: 'Print & Zines',
  software: 'Indie Digital'
}

const CONDITION_LABELS: Record<string, string> = {
  'mint': 'Mint',
  'like-new': 'Like new',
  'good': 'Good',
  'well-loved': 'Well-loved',
  'parts': 'For parts',
  'drm-free': 'DRM-free'
}

export interface CatalogListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  typicalLowUsd?: number
  typicalHighUsd?: number
  obo?: boolean
  condition: string
  city?: string
  flaws: string
  images: string[]
}

export interface CatalogQueryState {
  mode: string
  category: string
  city: string
  fulfillment: string
  search: string
  belowTypicalOnly: boolean
  oboOnly: boolean
  sort: string
  currency: string
  seller: string
}

function formatMoney(amountUsd: number, currency: string): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD
  const converted = Math.round(amountUsd * meta.rate)
  return `${meta.symbol}${converted.toLocaleString('en-US')}`
}

function formatListingPrice(
  item: CatalogListing,
  currency: string
): string {
  if (item.mode === 'free') return 'Free'
  if (item.mode === 'trade') return 'Trade'
  if (item.mode === 'iso')
    return `Up to ${formatMoney(item.priceUsd, currency)}`
  return formatMoney(item.priceUsd, currency)
}

function isBelowTypical(item: CatalogListing): boolean {
  if (
    item.mode === 'free' ||
    item.mode === 'trade' ||
    item.mode === 'iso' ||
    item.typicalLowUsd == null ||
    item.typicalHighUsd == null ||
    item.typicalHighUsd <= item.typicalLowUsd
  ) {
    return false
  }
  return item.priceUsd < item.typicalLowUsd
}

function secondaryMetaLabel(item: CatalogListing): string {
  if (item.mode === 'digital') {
    return 'Offline edition'
  }
  if (item.mode === 'iso') {
    return CATEGORY_LABELS[item.category] ?? item.category
  }
  return CONDITION_LABELS[item.condition] ?? item.condition
}

function listingHref(itemId: string, currency: string): string {
  const base = `/marketplace/item/${encodeURIComponent(itemId)}`
  return currency !== 'USD' ? `${base}?currency=${currency}` : base
}

function buildResetHref(query: CatalogQueryState): string {
  const params = new URLSearchParams()
  if (query.sort !== 'newest') {
    params.set('sort', query.sort)
  }
  if (query.currency !== 'USD') {
    params.set('currency', query.currency)
  }
  const qs = params.toString()
  return qs ? `/marketplace?${qs}` : '/marketplace'
}

export function Catalog({
  listings,
  query,
  totalActive,
  isoCount,
  savedIds
}: {
  listings: CatalogListing[]
  query: CatalogQueryState
  totalActive: number
  isoCount: number
  savedIds: string[]
}) {
  const resetHref = buildResetHref(query)
  const activeCompare = api.readCompareIds(
    getContext().request.headers.get('cookie') ?? ''
  )

  return (
    <div
      class={css.wrap}
      id='mk-browse-wrap'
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
        <div
          class={css.grid}
          id='mk-grid'
        >
          {listings.map((item) => {
            const href = listingHref(item.id, query.currency)
            const saved = savedIds.includes(item.id)
            const inCompare = activeCompare.includes(item.id)

            return (
              <article
                class={css.card}
                data-listing-id={item.id}
              >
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
                    <span
                      class={css.modeDot}
                      data-mode={item.mode}
                    />
                    <span>{MODE_SHORT[item.mode] ?? item.mode}</span>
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
                    {isBelowTypical(item) ? (
                      <span
                        class={css.cardVerdict}
                        data-tone='good'
                      >
                        Below typical
                      </span>
                    ) : null}
                    {!isBelowTypical(item) && item.obo ? (
                      <span class={css.cardVerdict}>OBO</span>
                    ) : null}
                  </div>
                  <div class={css.cardActions}>
                    <button
                      action={api.toggleSavedListing}
                      data={{ listingId: item.id }}
                      class={css.cardAct}
                      data-active={saved ? 'true' : 'false'}
                    >
                      <Icon
                        name='bookmark-simple'
                        size={12}
                      />
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                    <button
                      action={api.toggleCompareListing}
                      data={{ listingId: item.id }}
                      class={css.cardAct}
                      data-active={inCompare ? 'true' : 'false'}
                      data-toggle-compare={item.id}
                    >
                      <Icon
                        name='scales'
                        size={12}
                      />
                      <span>
                        {inCompare ? 'Comparing' : 'Compare'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div
          class={css.emptyNotice}
          id='mk-empty'
        >
          <Icon
            name='storefront'
            size={24}
          />
          <h3>No listings match these filters</h3>
          <p>Try widening your category, city, or search text.</p>
          <a
            href={resetHref}
            class={css.actionGhost}
          >
            Reset filters
          </a>
        </div>
      )}
    </div>
  )
}
