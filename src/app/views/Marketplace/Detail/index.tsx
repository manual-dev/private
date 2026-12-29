import { getContext } from '#context'
import { Form, Icon } from '#ui'
import {
  askListingQuestion,
  FALLBACK_LISTING_IMAGE,
  getMarketplaceListingById,
  listMarketplaceBag,
  listMarketplaceListings,
  listMarketplaceSellers,
  listSavedListingIds,
  readCompareIds,
  toggleBagListing,
  toggleCompareListing,
  toggleSavedListing
} from '../api.ts'
import { openOfferModal } from '../browser.ts'
import { ListingCard, secondaryMetaLabel } from '../Catalog/index.tsx'
import * as catalogCss from '../Catalog/style.css'
import { CATEGORY_META, MODE_META, TODAY_REF_ISO } from '../meta.ts'
import { parseMarketQuery } from '../href.ts'
import { MarketLayout } from '../shared.tsx'
import * as sidebarCss from '../Sidebar/style.css'
import * as css from '../style.css'
import {
  assessPrice,
  formatListingPrice,
  formatMoney,
  formatRelativeTime
} from '../utils.ts'
import * as detailBrowser from './browser.ts'
import * as detailCss from './style.css'

import type { Listing } from '../types.ts'

export const route = '/marketplace/item/:id'

function getRelatedListings(item: Listing, allListings: Listing[]) {
  const primary = allListings.filter(
    (entry) =>
      entry.id !== item.id &&
      entry.mode !== 'iso' &&
      (entry.category === item.category || entry.sellerId === item.sellerId)
  )
  const fallback = allListings.filter(
    (entry) =>
      entry.id !== item.id &&
      entry.mode !== 'iso' &&
      !primary.some((existing) => existing.id === entry.id)
  )

  return [...primary, ...fallback].slice(0, 3)
}

export async function MarketplaceDetailView() {
  const ctx = getContext()
  const query = parseMarketQuery()
  const rawId = ctx.params.id ?? ''
  const [item, allListings, sellers, savedIds, bagItems] = await Promise.all([
    getMarketplaceListingById(rawId),
    listMarketplaceListings(),
    listMarketplaceSellers(),
    listSavedListingIds(),
    listMarketplaceBag()
  ])

  if (!item) {
    ctx.statusCode = 404

    return (
      <MarketLayout
        activeView='detail'
        basePath='/marketplace'
        query={query}
        count={0}
      >
        <div class={css.detailWrap} id='mk-detail-wrap'>
          <div class={catalogCss.empty}>
            <Icon name='storefront' size={28} />
            <h3>Listing not found</h3>
            <p>This listing may have been removed or the URL is invalid.</p>
            <a href='/marketplace' class={catalogCss.ghostBtn}>
              Back to Marketplace
            </a>
          </div>
        </div>
      </MarketLayout>
    )
  }

  const seller = sellers[item.sellerId]
  const assess = assessPrice(item, query.currency)
  const saved = savedIds.includes(item.id)
  const inCompare = readCompareIds(ctx.request.headers.get('cookie') ?? '').includes(item.id)
  const inBag = bagItems.some((entry) => entry.listingId === item.id)
  const defaultFulfillment = item.fulfillment.includes('digital')
    ? 'digital'
    : item.fulfillment.includes('pickup')
      ? 'pickup'
      : 'shipping'
  const canBuy =
    item.mode === 'sale' || item.mode === 'digital' || item.mode === 'free'
  const backHref =
    item.mode === 'iso' ? '/marketplace/wanted' : '/marketplace'
  const backLabel =
    item.mode === 'iso' ? 'Back to Wanted (ISO)' : 'Back to Marketplace'
  const nowMs = new Date(TODAY_REF_ISO).getTime()
  const related = getRelatedListings(item, allListings)

  return (
    <MarketLayout
      activeView='detail'
      basePath='/marketplace'
      query={query}
      count={allListings.filter((entry) => entry.mode !== 'iso').length}
    >
      <div
        class={css.detailWrap}
        id='mk-detail-wrap'
        data-detail-id={item.id}
        onclick={detailBrowser.handleDetailClick}
      >
        <div class={detailCss.detTopbar}>
          <a href={backHref} class={detailCss.backBtn} id='mk-back-btn'>
            <Icon name='arrow-left' size={15} />
            <span>{backLabel}</span>
          </a>
          <div class={detailCss.detCrumbs}>
            <span>{CATEGORY_META[item.category].label}</span>
            {item.city ? (
              <>
                <span aria-hidden='true'>·</span>
                <span>{item.city}</span>
              </>
            ) : null}
          </div>
          <div class={css.detTopActions}>
            <button
              action={toggleSavedListing}
              data={{ listingId: item.id }}
              class={css.ghostBtn}
              data-size='sm'
              data-active={saved ? 'true' : 'false'}
            >
              <Icon name='bookmark-simple' size={13} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              action={toggleCompareListing}
              data={{ listingId: item.id }}
              class={css.ghostBtn}
              data-size='sm'
              data-active={inCompare ? 'true' : 'false'}
              data-toggle-compare={item.id}
            >
              <Icon name='scales' size={13} />
              <span>{inCompare ? 'Comparing' : 'Compare'}</span>
            </button>
            <button
              type='button'
              class={css.ghostBtn}
              data-size='sm'
              id='mk-copy-link-btn'
            >
              <Icon name='copy' size={13} />
              <span>Share</span>
            </button>
          </div>
        </div>

        <div class={detailCss.detGrid}>
          <div class={css.detMediaCol}>
            <div class={css.detHero}>
              <img
                id='mk-detail-hero-img'
                src={item.images[0] ?? FALLBACK_LISTING_IMAGE}
                alt={item.title}
                referrerPolicy='no-referrer'
              />
              {item.images.length > 1 ? (
                <span class={css.detCounter} id='mk-detail-counter'>
                  1 / {item.images.length}
                </span>
              ) : null}
            </div>
            {item.images.length > 1 ? (
              <div class={css.thumbStrip}>
                {item.images.map((src, idx) => (
                  <button
                    type='button'
                    class={detailCss.thumbBtn}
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
              <div class={sidebarCss.secHead}>
                <span>Included &amp; provenance</span>
              </div>
              <ul class={css.checkList}>
                {item.included.map((inc) => (
                  <li>
                    <Icon name='check' size={14} />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
              {item.year || item.usage ? (
                <div class={css.detMetaRow}>
                  <Icon name='clock' size={14} />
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
                <Icon name='info' size={14} />
                <span>{item.provenance}</span>
              </div>
              {item.license ? (
                <div class={css.detMetaRow}>
                  <Icon name='seal-check' size={14} />
                  <span>{item.license}</span>
                </div>
              ) : null}
              {item.checksum ? (
                <div class={css.detMetaRow}>
                  <Icon name='package' size={14} />
                  <code>{item.checksum}</code>
                </div>
              ) : null}
            </section>
          </div>

          <div class={css.detInfoCol}>
            <div class={css.detBuyCard}>
              <div class={catalogCss.detEyebrow}>
                <span class={css.modeDot} data-mode={item.mode} />
                <span>{MODE_META[item.mode].label}</span>
                <span aria-hidden='true'>·</span>
                <span>{secondaryMetaLabel(item)}</span>
                <span aria-hidden='true'>·</span>
                <span>{formatRelativeTime(item.postedAt, nowMs)}</span>
              </div>

              <h1 class={detailCss.detTitle}>{item.title}</h1>

              <div class={css.detPriceRow}>
                <strong class={detailCss.detPrice}>
                  {formatListingPrice(item, query.currency)}
                </strong>
                {item.originalPriceUsd ? (
                  <span class={css.detOrig}>
                    {formatMoney(item.originalPriceUsd, query.currency)}
                  </span>
                ) : null}
                {item.obo ? (
                  <span class={css.detSub}>Open to offers</span>
                ) : null}
              </div>

              {assess.tone !== 'none' ? (
                <div class={css.priceMeter}>
                  <div class={css.priceTrack}>
                    <span class={css.priceBand} aria-hidden='true' />
                    <i
                      data-tone={assess.tone}
                      style={`left:${assess.positionPct}%`}
                    />
                  </div>
                  <p class={css.priceVerdict} data-tone={assess.tone}>
                    {assess.label}
                  </p>
                </div>
              ) : null}

              <p class={css.detDesc}>{item.description}</p>

              <div class={css.detCtaStack}>
                {canBuy ? (
                  <button
                    action={toggleBagListing}
                    data={{
                      listingId: item.id,
                      fulfillment: defaultFulfillment
                    }}
                    class={css.primaryBtn}
                    data-size='lg'
                    data-active={inBag ? 'true' : 'false'}
                  >
                    <Icon
                      name={inBag ? 'check' : 'shopping-bag'}
                      size={15}
                    />
                    <span>
                      {inBag
                        ? 'In bag'
                        : item.mode === 'free'
                          ? 'Claim item'
                          : 'Add to bag'}
                    </span>
                  </button>
                ) : (
                  <button
                    type='button'
                    class={css.primaryBtn}
                    data-size='lg'
                    data-open-offer={`${item.mode === 'iso' ? 'iso-reply' : 'trade'}:${item.id}`}
                    onclick={openOfferModal}
                  >
                    <Icon name='handshake' size={15} />
                    <span>
                      {item.mode === 'iso'
                        ? 'I have this'
                        : 'Propose trade'}
                    </span>
                  </button>
                )}
                <button
                  type='button'
                  class={css.ghostBtn}
                  data-size='lg'
                  data-open-offer={`${item.mode === 'sale' && item.obo ? 'offer' : 'message'}:${item.id}`}
                  onclick={openOfferModal}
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
                    <Icon name='map-pin' size={14} />
                    <span>
                      {item.pickupSpot ?? item.city} ({item.city})
                    </span>
                  </div>
                  <div class={css.detMetaRow}>
                    <Icon name='truck' size={14} />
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
                    <Icon name='package' size={14} />
                    <span>
                      Instant DRM-free offline download · zero launcher
                    </span>
                  </div>
                </div>
              )}

              {seller ? (
                <div class={css.detMember}>
                  <div class={sidebarCss.secHead}>
                    <span>Listed by</span>
                  </div>
                  <a
                    href={`/marketplace?seller=${encodeURIComponent(seller.id)}`}
                    class={detailCss.sellerBtn}
                    data-seller-id={seller.id}
                  >
                    <img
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
          <div class={sidebarCss.secHead}>
            <span id='mk-qa-heading'>
              Public Q&amp;A ({item.qa.length})
            </span>
          </div>
          <div id='mk-qa-body'>
            {item.qa.length > 0 ? (
              <div class={css.qaList}>
                {item.qa.map((q) => (
                  <div class={detailCss.qaItem}>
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
          <Form action={askListingQuestion} class={css.qaForm} id='mk-qa-form'>
            <input type='hidden' name='listingId' value={item.id} />
            <input
              id='mk-qa-input'
              name='text'
              type='text'
              required
              maxLength={240}
              placeholder='Ask a public question about this listing…'
            />
            <button type='submit' class={css.primaryBtn}>
              Ask question
            </button>
          </Form>
        </section>

        {related.length > 0 ? (
          <section class={css.detRelated}>
            <div class={sidebarCss.secHead}>
              <span>More in the marketplace</span>
            </div>
            <div class={catalogCss.grid}>
              {related.map((entry) => (
                <ListingCard
                  item={entry}
                  query={query}
                  savedIds={savedIds}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </MarketLayout>
  )
}

export default MarketplaceDetailView
