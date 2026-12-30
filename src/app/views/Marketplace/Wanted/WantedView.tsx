import { Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const TODAY_REF_ISO = '2026-12-23T18:00:00Z'

const CURRENCY_META: Record<
  string,
  { symbol: string; rate: number }
> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 }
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

export interface WantedListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  city?: string
  sellerId: string
  postedAt: string
  description: string
}

function formatMoney(amountUsd: number, currency: string): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD
  const converted = Math.round(amountUsd * meta.rate)
  return `${meta.symbol}${converted.toLocaleString('en-US')}`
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

function listingHref(itemId: string, currency: string): string {
  const base = `/marketplace/item/${encodeURIComponent(itemId)}`
  return currency !== 'USD' ? `${base}?currency=${currency}` : base
}

function buildResetHref(sort: string, currency: string): string {
  const params = new URLSearchParams()
  if (sort !== 'newest') params.set('sort', sort)
  if (currency !== 'USD') params.set('currency', currency)
  const qs = params.toString()
  return qs ? `/marketplace/wanted?${qs}` : '/marketplace/wanted'
}

export async function WantedView({
  listings,
  totalActive,
  isoCount,
  sort,
  currency
}: {
  listings: WantedListing[]
  totalActive: number
  isoCount: number
  sort: string
  currency: string
}) {
  const sellers = await api.listWantedSellers()
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const resetHref = buildResetHref(sort, currency)

  return (
    <div
      class={css.wrap}
      id='mk-iso-wrap'
    >
      <header class={css.intro}>
        <div>
          <h1 id='mk-intro-title'>Wanted (ISO) Board</h1>
          <p id='mk-intro-sub'>
            Tell the community what you need before buying new —
            trade, repair, or source directly.
          </p>
        </div>
        <div id='mk-intro-stat'>
          {totalActive} active · {isoCount} wanted
        </div>
      </header>

      {listings.length > 0 ? (
        <div
          class={css.isoList}
          id='mk-iso-list'
        >
          {listings.map((item) => {
            const seller = sellers[item.sellerId]

            return (
              <article
                class={css.isoCard}
                data-listing-id={item.id}
              >
                <a
                  href={listingHref(item.id, currency)}
                  class={css.isoLink}
                >
                  <div class={css.cardEyebrow}>
                    <span
                      class={css.modeDot}
                      data-mode='iso'
                    />
                    <span>
                      {CATEGORY_LABELS[item.category] ??
                        item.category}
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
                      {formatRelativeTime(item.postedAt, nowMs)}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </a>
                <div class={css.isoSide}>
                  <strong>
                    Up to {formatMoney(item.priceUsd, currency)}
                  </strong>
                  <button
                    type='button'
                    class={css.actionGhost}
                    data-size='sm'
                    data-open-offer={`iso-reply:${item.id}`}
                    onclick={browser.openOfferModal}
                  >
                    <Icon
                      name='handshake'
                      size={13}
                    />
                    <span>I have this</span>
                  </button>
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
            name='magnifying-glass'
            size={24}
          />
          <h3>No wanted posts match these filters</h3>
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
