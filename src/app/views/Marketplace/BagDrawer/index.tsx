import { Icon } from '#ui'
import { listBagListings, toggleBagListing } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { BagListingItem } from './api.ts'

function formatPrice(item: BagListingItem): string {
  if (item.mode === 'free') {
    return 'Free'
  }
  if (item.mode === 'trade') {
    return 'Trade'
  }
  if (item.mode === 'iso') {
    return `Up to $${Math.round(item.priceUsd).toLocaleString('en-US')}`
  }
  return `$${Math.round(item.priceUsd).toLocaleString('en-US')}`
}

export async function BagDrawer() {
  const items = await listBagListings()

  return (
    <div
      class={css.drawerScrim}
      id='mk-bag-drawer'
      onclick={browser.dismissDrawer}
      onload={browser.setupBagDrawer}
      hidden
    >
      <aside
        class={css.drawer}
        role='dialog'
        aria-modal='true'
        aria-label='Shopping bag'
      >
        <header class={css.modalHead}>
          <h2>Bag</h2>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            aria-label='Close bag'
            onclick={browser.closeDrawer}
          >
            <Icon name='x' size={15} />
          </button>
        </header>
        <div class={css.drawerBody} id='mk-bag-body'>
          {items.length === 0 ? (
            <p>Your bag is empty.</p>
          ) : (
            items.map((item) => (
              <article class={css.palItem} data-bag-item={item.id}>
                <a href={`/marketplace/item/${item.id}`}>{item.title}</a>
                <small>{formatPrice(item)}</small>
                <button
                  action={toggleBagListing}
                  data={{
                    listingId: item.id,
                    fulfillment: item.fulfillment
                  }}
                  class={css.iconBtn}
                  data-size='sm'
                  aria-label={`Remove ${item.title} from bag`}
                >
                  <Icon name='trash' size={13} />
                </button>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  )
}
