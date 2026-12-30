import { getContext } from '#context'
import { Avatar, Form, Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { DetailListing } from './api.ts'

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

const MODE_META: Record<string, { label: string; short: string }> = {
  sale: { label: 'For sale', short: 'Sale' },
  trade: { label: 'Trade', short: 'Trade' },
  free: { label: 'Free', short: 'Free' },
  digital: { label: 'Digital', short: 'DRM-free' },
  iso: { label: 'Wanted (ISO)', short: 'ISO' }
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

export interface RelatedListingSummary {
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
  sellerId: string
  flaws: string
  images: string[]
}

function formatMoney(amountUsd: number, currency: string): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD
  const converted = Math.round(amountUsd * meta.rate)
  return `${meta.symbol}${converted.toLocaleString('en-US')}`
}

function formatListingPrice(
  mode: string,
  priceUsd: number,
  currency: string
): string {
  if (mode === 'free') return 'Free'
  if (mode === 'trade') return 'Trade'
  if (mode === 'iso')
    return `Up to ${formatMoney(priceUsd, currency)}`
  return formatMoney(priceUsd, currency)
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

function assessPrice(
  item: {
    mode: string
    priceUsd: number
    typicalLowUsd?: number
    typicalHighUsd?: number
  },
  currency: string
): {
  label: string
  tone: 'good' | 'fair' | 'high' | 'none'
  positionPct: number
} {
  if (
    item.mode === 'free' ||
    item.mode === 'trade' ||
    item.mode === 'iso' ||
    item.typicalLowUsd == null ||
    item.typicalHighUsd == null ||
    item.typicalHighUsd <= item.typicalLowUsd
  ) {
    return { label: '', tone: 'none', positionPct: 50 }
  }
  const low = item.typicalLowUsd
  const high = item.typicalHighUsd
  const rawPct = ((item.priceUsd - low) / (high - low)) * 60 + 20
  const positionPct = Math.max(8, Math.min(92, Math.round(rawPct)))

  if (item.priceUsd < low) {
    return {
      label: `Below typical (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
      tone: 'good',
      positionPct
    }
  }
  if (item.priceUsd > high) {
    return {
      label: `Above typical (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
      tone: 'high',
      positionPct
    }
  }
  return {
    label: `Fair range (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
    tone: 'fair',
    positionPct
  }
}

function secondaryMetaLabel(item: {
  mode: string
  category: string
  condition: string
}): string {
  if (item.mode === 'digital') return 'Offline edition'
  if (item.mode === 'iso')
    return CATEGORY_LABELS[item.category] ?? item.category
  return CONDITION_LABELS[item.condition] ?? item.condition
}

function getRelatedListings(
  item: DetailListing,
  allListings: RelatedListingSummary[]
): RelatedListingSummary[] {
  const primary = allListings.filter(
    (entry) =>
      entry.id !== item.id &&
      entry.mode !== 'iso' &&
      (entry.category === item.category ||
        entry.sellerId === item.sellerId)
  )
  const fallback = allListings.filter(
    (entry) =>
      entry.id !== item.id &&
      entry.mode !== 'iso' &&
      !primary.some((existing) => existing.id === entry.id)
  )
  return [...primary, ...fallback].slice(0, 3)
}

function listingHref(itemId: string, currency: string): string {
  const base = `/marketplace/item/${encodeURIComponent(itemId)}`
  return currency !== 'USD' ? `${base}?currency=${currency}` : base
}

export async function DetailView({
  itemId,
  allListings,
  savedIds,
  bagListingIds,
  currency
}: {
  itemId: string
  allListings: RelatedListingSummary[]
  savedIds: string[]
  bagListingIds: string[]
  currency: string
}) {
  const ctx = getContext()
  const item = await api.getDetailListingById(itemId)

  if (!item) {
    return (
      <div
        class={css.detailWrap}
        id='mk-detail-wrap'
      >
        <div class={css.emptyNotice}>
          <Icon
            name='storefront'
            size={28}
          />
          <h3>Listing not found</h3>
          <p>
            This listing may have been removed or the URL is invalid.
          </p>
          <a
            href='/marketplace'
            class={css.actionGhost}
          >
            Back to Marketplace
          </a>
        </div>
      </div>
    )
  }

  const seller = await api.getDetailSeller(item.sellerId)
  const assess = assessPrice(item, currency)
  const saved = savedIds.includes(item.id)
  const activeCompare = api.readCompareIds(
    ctx.request.headers.get('cookie') ?? ''
  )
  const inCompare = activeCompare.includes(item.id)
  const inBag = bagListingIds.includes(item.id)
  let defaultFulfillment: 'digital' | 'pickup' | 'shipping' =
    'shipping'
  if (item.fulfillment.includes('digital')) {
    defaultFulfillment = 'digital'
  } else if (item.fulfillment.includes('pickup')) {
    defaultFulfillment = 'pickup'
  }
  const canBuy =
    item.mode === 'sale' ||
    item.mode === 'digital' ||
    item.mode === 'free'
  const backHref =
    item.mode === 'iso' ? '/marketplace/wanted' : '/marketplace'
  const backLabel =
    item.mode === 'iso'
      ? 'Back to Wanted (ISO)'
      : 'Back to Marketplace'
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const related = getRelatedListings(item, allListings)

  return (
    <div
      class={css.detailWrap}
      id='mk-detail-wrap'
      data-detail-id={item.id}
      onclick={browser.handleDetailClick}
    >
      <div class={css.detTopbar}>
        <a
          href={backHref}
          class={css.backBtn}
          id='mk-back-btn'
        >
          <Icon
            name='arrow-left'
            size={15}
          />
          <span>{backLabel}</span>
        </a>
        <div class={css.detCrumbs}>
          <span>
            {CATEGORY_LABELS[item.category] ?? item.category}
          </span>
          {item.city ? (
            <>
              <span aria-hidden='true'>·</span>
              <span>{item.city}</span>
            </>
          ) : null}
        </div>
        <div class={css.detTopActions}>
          <button
            action={api.toggleSavedListing}
            data={{ listingId: item.id }}
            class={css.actionGhost}
            data-size='sm'
            data-active={saved ? 'true' : 'false'}
          >
            <Icon
              name='bookmark-simple'
              size={13}
            />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            action={api.toggleCompareListing}
            data={{ listingId: item.id }}
            class={css.actionGhost}
            data-size='sm'
            data-active={inCompare ? 'true' : 'false'}
            data-toggle-compare={item.id}
          >
            <Icon
              name='scales'
              size={13}
            />
            <span>{inCompare ? 'Comparing' : 'Compare'}</span>
          </button>
          <button
            type='button'
            class={css.actionGhost}
            data-size='sm'
            id='mk-copy-link-btn'
          >
            <Icon
              name='copy'
              size={13}
            />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div class={css.detGrid}>
        <div class={css.detMediaCol}>
          <div class={css.detHero}>
            <img
              id='mk-detail-hero-img'
              src={item.images[0] ?? FALLBACK_LISTING_IMAGE}
              alt={item.title}
              referrerPolicy='no-referrer'
            />
            {item.images.length > 1 ? (
              <span
                class={css.detCounter}
                id='mk-detail-counter'
              >
                1 / {item.images.length}
              </span>
            ) : null}
          </div>
          {item.images.length > 1 ? (
            <div class={css.thumbStrip}>
              {item.images.map((src, idx) => (
                <button
                  type='button'
                  class={css.thumbBtn}
                  data-active={idx === 0 ? 'true' : 'false'}
                  data-img-idx={String(idx)}
                  data-img-src={src}
                  aria-label={`Photo ${idx + 1}`}
                >
                  <img
                    src={src}
                    alt=''
                    referrerPolicy='no-referrer'
                  />
                </button>
              ))}
            </div>
          ) : null}

          <div class={css.flawBox}>
            <strong>Honest condition disclosure</strong>
            <p>{item.flaws}</p>
          </div>

          {item.tradeFor ? (
            <div class={css.flawBox}>
              <strong>Trade preferences</strong>
              <p>{item.tradeFor}</p>
            </div>
          ) : null}

          <section class={css.detBlock}>
            <div class={css.secHead}>
              <span>Included &amp; provenance</span>
            </div>
            <ul class={css.checkList}>
              {item.included.map((inc) => (
                <li>
                  <Icon
                    name='check'
                    size={14}
                  />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
            {item.year || item.usage ? (
              <div class={css.detMetaRow}>
                <Icon
                  name='clock'
                  size={14}
                />
                <span>
                  {[
                    item.year ? `Purchased ${item.year}` : '',
                    item.usage ?? ''
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            ) : null}
            <div class={css.detMetaRow}>
              <Icon
                name='info'
                size={14}
              />
              <span>{item.provenance}</span>
            </div>
            {item.license ? (
              <div class={css.detMetaRow}>
                <Icon
                  name='seal-check'
                  size={14}
                />
                <span>{item.license}</span>
              </div>
            ) : null}
            {item.checksum ? (
              <div class={css.detMetaRow}>
                <Icon
                  name='package'
                  size={14}
                />
                <code>{item.checksum}</code>
              </div>
            ) : null}
          </section>
        </div>

        <div class={css.detInfoCol}>
          <div class={css.detBuyCard}>
            <div class={css.detEyebrow}>
              <span
                class={css.modeDot}
                data-mode={item.mode}
              />
              <span>{MODE_META[item.mode]?.label ?? item.mode}</span>
              <span aria-hidden='true'>·</span>
              <span>{secondaryMetaLabel(item)}</span>
              <span aria-hidden='true'>·</span>
              <span>{formatRelativeTime(item.postedAt, nowMs)}</span>
            </div>

            <h1 class={css.detTitle}>{item.title}</h1>

            <div class={css.detPriceRow}>
              <strong class={css.detPrice}>
                {formatListingPrice(
                  item.mode,
                  item.priceUsd,
                  currency
                )}
              </strong>
              {item.originalPriceUsd ? (
                <span class={css.detOrig}>
                  {formatMoney(item.originalPriceUsd, currency)}
                </span>
              ) : null}
              {item.obo ? (
                <span class={css.detSub}>Open to offers</span>
              ) : null}
            </div>

            {assess.tone !== 'none' ? (
              <div class={css.priceMeter}>
                <div class={css.priceTrack}>
                  <span
                    class={css.priceBand}
                    aria-hidden='true'
                  />
                  <i
                    data-tone={assess.tone}
                    style={`left:${assess.positionPct}%`}
                  />
                </div>
                <p
                  class={css.priceVerdict}
                  data-tone={assess.tone}
                >
                  {assess.label}
                </p>
              </div>
            ) : null}

            <p class={css.detDesc}>{item.description}</p>

            <div class={css.detCtaStack}>
              {canBuy ? (
                <button
                  action={api.toggleBagListing}
                  data={{
                    listingId: item.id,
                    fulfillment: defaultFulfillment
                  }}
                  class={css.actionPrimary}
                  data-size='lg'
                  data-active={inBag ? 'true' : 'false'}
                >
                  <Icon
                    name={inBag ? 'check' : 'shopping-bag'}
                    size={15}
                  />
                  <span>
                    {inBag ? 'In bag' : null}
                    {!inBag && item.mode === 'free'
                      ? 'Claim item'
                      : null}
                    {!inBag && item.mode !== 'free'
                      ? 'Add to bag'
                      : null}
                  </span>
                </button>
              ) : (
                <button
                  type='button'
                  class={css.actionPrimary}
                  data-size='lg'
                  data-open-offer={`${item.mode === 'iso' ? 'iso-reply' : 'trade'}:${item.id}`}
                  onclick={browser.openOfferModal}
                >
                  <Icon
                    name='handshake'
                    size={15}
                  />
                  <span>
                    {item.mode === 'iso'
                      ? 'I have this'
                      : 'Propose trade'}
                  </span>
                </button>
              )}
              <button
                type='button'
                class={css.actionGhost}
                data-size='lg'
                data-open-offer={`${item.mode === 'sale' && item.obo ? 'offer' : 'message'}:${item.id}`}
                onclick={browser.openOfferModal}
              >
                <Icon
                  name={
                    item.mode === 'sale' && item.obo
                      ? 'tag'
                      : 'chat-circle'
                  }
                  size={15}
                />
                <span>
                  {item.mode === 'sale' && item.obo
                    ? 'Make an offer'
                    : 'Message member'}
                </span>
              </button>
            </div>

            {item.city ? (
              <div class={css.detLogistics}>
                <div class={css.detMetaRow}>
                  <Icon
                    name='map-pin'
                    size={14}
                  />
                  <span>
                    {item.pickupSpot ?? item.city} ({item.city})
                  </span>
                </div>
                <div class={css.detMetaRow}>
                  <Icon
                    name='truck'
                    size={14}
                  />
                  <span>
                    {item.fulfillment.includes('shipping')
                      ? 'Insured shipping or safe local handoff'
                      : 'Local in-person pickup only'}
                  </span>
                </div>
              </div>
            ) : (
              <div class={css.detLogistics}>
                <div class={css.detMetaRow}>
                  <Icon
                    name='package'
                    size={14}
                  />
                  <span>
                    Instant DRM-free offline download · zero launcher
                  </span>
                </div>
              </div>
            )}

            {seller ? (
              <div class={css.detMember}>
                <div class={css.secHead}>
                  <span>Listed by</span>
                </div>
                <a
                  href={`/marketplace?seller=${encodeURIComponent(seller.id)}`}
                  class={css.sellerBtn}
                  data-seller-id={seller.id}
                >
                  <Avatar
                    src={seller.avatar}
                    alt=''
                    data-illus={seller.illus ? 'true' : 'false'}
                    referrerPolicy='no-referrer'
                  />
                  <div>
                    <strong>{seller.name}</strong>
                    <small>
                      {seller.city} · {seller.completed} completed ·{' '}
                      {seller.responseTime}
                    </small>
                  </div>
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <section class={css.detQa}>
        <div class={css.secHead}>
          <span id='mk-qa-heading'>
            Public Q&amp;A ({item.qa.length})
          </span>
        </div>
        <div id='mk-qa-body'>
          {item.qa.length > 0 ? (
            <div class={css.qaList}>
              {item.qa.map((q) => (
                <div class={css.qaItem}>
                  <p>{q.text}</p>
                  <small>
                    {q.by}
                    {q.isSeller ? ' · Seller' : ''} · {q.time}
                  </small>
                </div>
              ))}
            </div>
          ) : (
            <p class={css.hint}>
              No questions yet. Ask publicly about condition, fit, or
              handoff details.
            </p>
          )}
        </div>
        <Form
          action={api.askListingQuestion}
          class={css.qaForm}
          id='mk-qa-form'
        >
          <input
            type='hidden'
            name='listingId'
            value={item.id}
          />
          <input
            id='mk-qa-input'
            name='text'
            type='text'
            required
            maxLength={240}
            placeholder='Ask a public question about this listing…'
          />
          <button
            type='submit'
            class={css.actionPrimary}
          >
            Ask question
          </button>
        </Form>
      </section>

      {related.length > 0 ? (
        <section class={css.detRelated}>
          <div class={css.secHead}>
            <span>More in the marketplace</span>
          </div>
          <div class={css.grid}>
            {related.map((entry) => {
              const href = listingHref(entry.id, currency)
              const relSaved = savedIds.includes(entry.id)
              const relCompare = activeCompare.includes(entry.id)
              const relTone = assessPrice(entry, currency).tone

              return (
                <article
                  class={css.card}
                  data-listing-id={entry.id}
                >
                  <a
                    href={href}
                    class={css.cardMedia}
                    aria-label={entry.title}
                  >
                    <img
                      src={entry.images[0] ?? FALLBACK_LISTING_IMAGE}
                      alt={entry.title}
                      loading='lazy'
                      referrerPolicy='no-referrer'
                    />
                  </a>
                  <div class={css.cardBody}>
                    <div class={css.cardEyebrow}>
                      <span
                        class={css.modeDot}
                        data-mode={entry.mode}
                      />
                      <span>
                        {MODE_META[entry.mode]?.short ?? entry.mode}
                      </span>
                      <span aria-hidden='true'>·</span>
                      <span>{secondaryMetaLabel(entry)}</span>
                      {entry.city ? (
                        <>
                          <span aria-hidden='true'>·</span>
                          <span>{entry.city}</span>
                        </>
                      ) : null}
                    </div>
                    <h2 class={css.cardTitle}>
                      <a href={href}>{entry.title}</a>
                    </h2>
                    <p class={css.cardFlaw}>{entry.flaws}</p>
                    <div class={css.cardFoot}>
                      <strong class={css.cardPrice}>
                        {formatListingPrice(
                          entry.mode,
                          entry.priceUsd,
                          currency
                        )}
                      </strong>
                      {relTone === 'good' ? (
                        <span
                          class={css.cardVerdict}
                          data-tone='good'
                        >
                          Below typical
                        </span>
                      ) : null}
                      {relTone !== 'good' && entry.obo ? (
                        <span class={css.cardVerdict}>OBO</span>
                      ) : null}
                    </div>
                    <div class={css.cardActions}>
                      <button
                        action={api.toggleSavedListing}
                        data={{ listingId: entry.id }}
                        class={css.cardAct}
                        data-active={relSaved ? 'true' : 'false'}
                      >
                        <Icon
                          name='bookmark-simple'
                          size={12}
                        />
                        <span>{relSaved ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        action={api.toggleCompareListing}
                        data={{ listingId: entry.id }}
                        class={css.cardAct}
                        data-active={relCompare ? 'true' : 'false'}
                        data-toggle-compare={entry.id}
                      >
                        <Icon
                          name='scales'
                          size={12}
                        />
                        <span>
                          {relCompare ? 'Comparing' : 'Compare'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}
