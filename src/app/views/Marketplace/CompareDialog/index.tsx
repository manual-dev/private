import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from '#sense'
import { Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

function formatComparePrice(mode: string, priceUsd: number): string {
  if (mode === 'free') return 'Free'
  if (mode === 'trade') return 'Trade'
  const money = `$${Math.round(priceUsd).toLocaleString('en-US')}`
  return mode === 'iso' ? `Up to ${money}` : money
}

export async function CompareDialog() {
  const compareItems = await api.listCompareListings()

  return (
    <Dialog
      id='mk-compare-modal'
      labelledBy='mk-compare-heading'
      lg
      onload={browser.setupCompareDialog}
    >
      <DialogHeader
        titleId='mk-compare-heading'
        title='Compare listings'
      />
      <DialogBody id='mk-compare-body'>
        {compareItems.length === 0 ? (
          <p class={css.emptyNote}>
            No listings selected for comparison.
          </p>
        ) : (
          compareItems.map((item) => (
            <article
              class={css.palItem}
              data-compare-item={item.id}
            >
              <a href={`/marketplace/item/${item.id}`}>
                {item.title}
              </a>
              <small>
                {formatComparePrice(item.mode, item.priceUsd)} ·{' '}
                {item.condition} · {item.city ?? 'Digital'} ·{' '}
                {item.flaws}
              </small>
              <button
                action={api.toggleCompareListing}
                data={{ listingId: item.id }}
                class={css.removeBtn}
                aria-label={`Remove ${item.title} from comparison`}
              >
                <Icon
                  name='x'
                  size={13}
                />
              </button>
            </article>
          ))
        )}
      </DialogBody>
      <DialogFooter>
        <button
          action={api.clearCompareListings}
          class={css.clearBtn}
          id='mk-clear-compare-btn'
        >
          Clear selection
        </button>
        <Button
          type='button'
          primary
          sm
          onclick={browser.closeModal}
        >
          Done
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
