import { Icon } from '#ui'

import { listPaletteListings } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

function formatPalettePrice(mode: string, priceUsd: number): string {
  if (mode === 'free') return 'Free'
  if (mode === 'trade') return 'Trade'
  const money = `$${Math.round(priceUsd).toLocaleString('en-US')}`
  return mode === 'iso' ? `Up to ${money}` : money
}

export async function CommandPalette() {
  const listings = await listPaletteListings()

  return (
    <div
      class={css.paletteScrim}
      id='mk-palette'
      onclick={browser.dismissPalette}
      onload={browser.setupCommandPalette}
      hidden
    >
      <div
        class={css.palette}
        role='dialog'
        aria-modal='true'
        aria-label='Search marketplace and commands'
      >
        <div class={css.palInputRow}>
          <Icon name='magnifying-glass' size={16} />
          <input
            id='mk-pal-input'
            type='text'
            placeholder='Search items, flaws, cities, or actions…'
            aria-label='Search marketplace'
            autoComplete='off'
            oninput={browser.filterPalette}
          />
          <kbd>ESC</kbd>
        </div>
        <div
          class={css.palList}
          id='mk-pal-list'
          onclick={browser.handleClick}
        >
          <button
            type='button'
            class={css.palItem}
            data-pal-action='post'
            data-pal-text='post new listing create sell'
          >
            <span>Post a listing</span>
            <small>Action</small>
          </button>
          <button
            type='button'
            class={css.palItem}
            data-pal-action='bag'
            data-pal-text='open shopping bag cart'
          >
            <span>Open bag</span>
            <small>Action</small>
          </button>
          {listings.map((item) => (
            <a
              href={`/marketplace/item/${item.id}`}
              class={css.palItem}
              data-pal-link='true'
              data-pal-text={`${item.title} ${item.city ?? ''} ${item.category} ${item.flaws}`.toLowerCase()}
            >
              <span>{item.title}</span>
              <small>{formatPalettePrice(item.mode, item.priceUsd)}</small>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
