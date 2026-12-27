import { Icon } from '#ui'
import * as marketplaceData from '../data.ts'
import type { Listing } from '../data.ts'
import * as catalogBrowser from './browser.ts'
import * as css from './style.css'

export function Catalog({
  activeListings,
  isoCount
}: {
  activeListings: Listing[]
  isoCount: number
}) {
  return (
    <div class={css.wrap} id='mk-browse-wrap'>
      <header class={css.intro}>
        <div>
          <h1 id='mk-intro-title'>
            Community Marketplace
          </h1>
          <p id='mk-intro-sub'>
            Honest condition notes, fair-price checks, trades, and
            DRM-free digital work.
          </p>
        </div>
        <div id='mk-intro-stat'>
          {activeListings.length} active · {isoCount} wanted
        </div>
      </header>

      <div
        class={css.grid}
        id='mk-grid'
        onclick={catalogBrowser.handleClick}
      >
        {activeListings.map((item) => {
          const priceInfo = marketplaceData.assessPrice(item, 'USD')
          const secondaryMeta =
            item.mode === 'digital'
              ? 'Offline edition'
              : marketplaceData.CONDITION_META[item.condition].label
          return (
            <article class={css.card} data-select-item={item.id}>
              <div class={css.cardMedia}>
                <img
                  src={item.images[0]}
                  alt={item.title}
                  loading='lazy'
                  referrerPolicy='no-referrer'
                />
              </div>
              <div class={css.cardBody}>
                <div class={css.cardEyebrow}>
                  <span
                    class={css.modeDot}
                    data-mode={item.mode}
                  />
                  <span>{marketplaceData.MODE_META[item.mode].short}</span>
                  <span aria-hidden='true'>·</span>
                  <span>{secondaryMeta}</span>
                  {item.city ? (
                    <>
                      <span aria-hidden='true'>·</span>
                      <span>{item.city}</span>
                    </>
                  ) : null}
                </div>
                <h2 class={css.cardTitle}>{item.title}</h2>
                <p class={css.cardFlaw}>{item.flaws}</p>
                <div class={css.cardFoot}>
                  <strong class={css.cardPrice}>
                    {marketplaceData.formatListingPrice(item, 'USD')}
                  </strong>
                  {priceInfo.tone === 'good' ? (
                    <span class={css.cardVerdict} data-tone='good'>
                      Below typical
                    </span>
                  ) : item.obo ? (
                    <span class={css.cardVerdict}>OBO</span>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div
        class={css.ledger}
        id='mk-ledger'
        onclick={catalogBrowser.handleClick}
        hidden
      />

      <div
        class={css.isoList}
        id='mk-iso-list'
        onclick={catalogBrowser.handleClick}
        hidden
      />

      <div
        class={css.savedView}
        id='mk-saved-view'
        onclick={catalogBrowser.handleClick}
        hidden
      />

      <div class={css.empty} id='mk-empty' hidden>
        <Icon name='storefront' size={24} />
        <h3>No listings match these filters</h3>
        <p>Try widening your category, city, or search text.</p>
        <button
          type='button'
          class={css.ghostBtn}
          onclick={catalogBrowser.resetFilters}
        >
          Reset filters
        </button>
      </div>
    </div>
  )
}
