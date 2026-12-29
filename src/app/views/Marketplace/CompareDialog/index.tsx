import { Icon } from '#ui'

import {
  clearCompareListings,
  listCompareListings,
  toggleCompareListing
} from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

function formatComparePrice(mode: string, priceUsd: number): string {
  if (mode === 'free') return 'Free'
  if (mode === 'trade') return 'Trade'
  const money = `$${Math.round(priceUsd).toLocaleString('en-US')}`
  return mode === 'iso' ? `Up to ${money}` : money
}

export async function CompareDialog() {
  const compareItems = await listCompareListings()

  return (
    <div
      class={css.modalScrim}
      id='mk-compare-modal'
      onclick={browser.dismissModal}
      onload={browser.setupCompareDialog}
      hidden
    >
      <div
        class={css.modal}
        data-size='wide'
        role='dialog'
        aria-modal='true'
        aria-labelledby='mk-compare-heading'
      >
        <header class={css.modalHead}>
          <h2 id='mk-compare-heading'>Compare listings</h2>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            aria-label='Close'
            onclick={browser.closeModal}
          >
            <Icon name='x' size={15} />
          </button>
        </header>
        <div
          class={css.modalBody}
          id='mk-compare-body'
        >
          {compareItems.length === 0 ? (
            <p>No listings selected for comparison.</p>
          ) : (
            compareItems.map((item) => (
              <article class={css.palItem} data-compare-item={item.id}>
                <a href={`/marketplace/item/${item.id}`}>{item.title}</a>
                <small>
                  {formatComparePrice(item.mode, item.priceUsd)} · {item.condition} ·{' '}
                  {item.city ?? 'Digital'} · {item.flaws}
                </small>
                <button
                  action={toggleCompareListing}
                  data={{ listingId: item.id }}
                  class={css.iconBtn}
                  data-size='sm'
                  aria-label={`Remove ${item.title} from comparison`}
                >
                  <Icon name='x' size={13} />
                </button>
              </article>
            ))
          )}
        </div>
        <footer class={css.modalFoot}>
          <button
            action={clearCompareListings}
            class={css.ghostBtn}
            id='mk-clear-compare-btn'
          >
            Clear selection
          </button>
          <button
            type='button'
            class={css.primaryBtn}
            onclick={browser.closeModal}
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  )
}
