import { Icon } from '#ui'

import * as css from './style.css'

const FALLBACK_LISTING_IMAGE =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'
const TODAY_REF_ISO = '2026-12-23T18:00:00Z'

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

export interface LedgerListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  typicalLowUsd?: number
  typicalHighUsd?: number
  obo?: boolean
  condition: string
  fulfillment: string[]
  city?: string
  postedAt: string
  flaws: string
  images: string[]
}

function formatMoney(amountUsd: number, currency: string): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD
  const converted = Math.round(amountUsd * meta.rate)
  return `${meta.symbol}${converted.toLocaleString('en-US')}`
}

function formatListingPrice(
  item: LedgerListing,
  currency: string
): string {
  if (item.mode === 'free') return 'Free'
  if (item.mode === 'trade') return 'Trade'
  if (item.mode === 'iso')
    return `Up to ${formatMoney(item.priceUsd, currency)}`
  return formatMoney(item.priceUsd, currency)
}

function formatRelativeTime(iso: string, nowMs: number): string {
  const diffMin = Math.max(
    1,
    Math.round((nowMs - new Date(iso).getTime()) / 60000)
  )
  if (diffMin < 60) return `${diffMin}m ago`
  const diffH = Math.round(diffMin / 60)
  if (diffH < 24) return `${diffH}h ago`
  const diffD = Math.round(diffH / 24)
  return `${diffD}d ago`
}

function priceTone(
  item: LedgerListing
): 'good' | 'fair' | 'high' | 'none' {
  if (
    item.mode === 'free' ||
    item.mode === 'trade' ||
    item.mode === 'iso' ||
    item.typicalLowUsd == null ||
    item.typicalHighUsd == null ||
    item.typicalHighUsd <= item.typicalLowUsd
  ) {
    return 'none'
  }
  if (item.priceUsd < item.typicalLowUsd) return 'good'
  if (item.priceUsd > item.typicalHighUsd) return 'high'
  return 'fair'
}

function secondaryMetaLabel(item: LedgerListing): string {
  if (item.mode === 'digital') return 'Offline edition'
  if (item.mode === 'iso')
    return CATEGORY_LABELS[item.category] ?? item.category
  return CONDITION_LABELS[item.condition] ?? item.condition
}

function listingHref(itemId: string, currency: string): string {
  const base = `/marketplace/item/${encodeURIComponent(itemId)}`
  return currency !== 'USD' ? `${base}?currency=${currency}` : base
}

function buildResetHref(sort: string, currency: string): string {
  const params = new URLSearchParams()
  if (sort !== 'newest') params.set('sort', sort)
  if (currency !== 'USD') params.set('currency', currency)
  const qs = params.toString()
  return qs ? `/marketplace/ledger?${qs}` : '/marketplace/ledger'
}

export function LedgerView({
  listings,
  totalActive,
  isoCount,
  sort,
  currency
}: {
  listings: LedgerListing[]
  totalActive: number
  isoCount: number
  sort: string
  currency: string
}) {
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const resetHref = buildResetHref(sort, currency)

  return (
    <div
      class={css.wrap}
      id='mk-ledger-wrap'
    >
      <header class={css.intro}>
        <div>
          <h1 id='mk-intro-title'>Marketplace Ledger</h1>
          <p id='mk-intro-sub'>
            Compact classifieds view with upfront flaws and fair-price
            benchmarks.
          </p>
        </div>
        <div id='mk-intro-stat'>
          {totalActive} active · {isoCount} wanted
        </div>
      </header>

      {listings.length > 0 ? (
        <div
          class={css.ledger}
          id='mk-ledger'
        >
          {listings.map((item) => {
            const tone = priceTone(item)
            let priceNote = 'Fixed'
            if (tone === 'good') {
              priceNote = 'Below typical'
            } else if (item.obo) {
              priceNote = 'OBO'
            } else if (item.fulfillment.includes('digital')) {
              priceNote = 'Instant download'
            }

            return (
              <a
                href={listingHref(item.id, currency)}
                class={css.ledgerRow}
                data-listing-id={item.id}
              >
                <div class={css.ledgerThumb}>
                  <img
                    src={item.images[0] ?? FALLBACK_LISTING_IMAGE}
                    alt=''
                    loading='lazy'
                    referrerPolicy='no-referrer'
                  />
                </div>
                <div class={css.ledgerMain}>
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
                    <span aria-hidden='true'>·</span>
                    <span>
                      {formatRelativeTime(item.postedAt, nowMs)}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.flaws}</p>
                </div>
                <div class={css.ledgerPrice}>
                  <strong>
                    {formatListingPrice(item, currency)}
                  </strong>
                  <small data-tone={tone}>{priceNote}</small>
                </div>
              </a>
            )
          })}
        </div>
      ) : (
        <div
          class={css.emptyNotice}
          id='mk-empty'
        >
          <Icon
            name='list'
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
