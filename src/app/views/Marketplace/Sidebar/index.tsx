import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as sidebarBrowser from './browser.ts'
import {
  CATEGORY_META,
  CITIES,
  DEFAULT_BAG,
  DEFAULT_SAVED
} from '../data.ts'
import type { Listing } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
const MODE_FILTERS = [
  { id: 'all', label: 'All listings' },
  { id: 'sale', label: 'For sale' },
  { id: 'digital', label: 'DRM-free digital' },
  { id: 'trade', label: 'Trade / Swap' },
  { id: 'free', label: 'Free shelf' }
] as const

export function SidebarHead({
  activeCount
}: {
  activeCount: number
}) {
  return (
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Marketplace</span>
      <span class={css.sideCount} id='mk-side-count'>
        {activeCount}
      </span>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.sm} ${parentCss.mobileOnly}`}
        aria-label='Close marketplace sidebar'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon name='x' size={14} />
      </button>
    </div>
  )
}

export function Sidebar({
  activeListings,
  isoCount
}: {
  activeListings: Listing[]
  isoCount: number
}) {
  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='mk-open-palette-btn'
        onclick={sidebarBrowser.openPalette}
      >
        <Icon name='magnifying-glass' size={14} />
        <span>Search listings…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideSection}>
        <button
          type='button'
          class={`${css.navRow} ${parentCss.active}`}
          data-open-view='grid'
          onclick={sidebarBrowser.openView}
        >
          <Icon name='storefront' size={15} />
          <span>All active</span>
          <small>{activeListings.length}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-open-view='iso'
          onclick={sidebarBrowser.openView}
        >
          <Icon name='magnifying-glass' size={15} />
          <span>Wanted (ISO)</span>
          <small id='mk-side-iso-count'>{isoCount}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-open-view='saved'
          onclick={sidebarBrowser.openView}
        >
          <Icon name='bookmark-simple' size={15} />
          <span>Saved</span>
          <small id='mk-side-saved-count'>
            {DEFAULT_SAVED.length}
          </small>
        </button>
        <button
          type='button'
          class={css.navRow}
          id='mk-open-bag-side'
          onclick={browser.openBag}
        >
          <Icon name='shopping-bag' size={15} />
          <span>Bag</span>
          <small id='mk-side-bag-count'>{DEFAULT_BAG.length}</small>
        </button>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Type</div>
        <div class={css.sideList}>
          {MODE_FILTERS.map((m) => {
            const count =
              m.id === 'all'
                ? activeListings.length
                : activeListings.filter((l) => l.mode === m.id).length
            return (
              <button
                type='button'
                class={`${css.filterRow}${m.id === 'all' ? ` ${parentCss.active}` : ''}`}
                data-mode={m.id}
                aria-pressed={m.id === 'all' ? 'true' : 'false'}
                onclick={sidebarBrowser.selectMode}
              >
                <span class={`${parentCss.modeDot} ${parentCss[m.id] ?? ''}`} />
                <span>{m.label}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Categories</div>
        <div class={css.catGrid}>
          <button
            type='button'
            class={`${css.catBtn} ${parentCss.active}`}
            data-category='all'
            onclick={sidebarBrowser.selectCategory}
          >
            All
          </button>
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <button
              type='button'
              class={css.catBtn}
              data-category={key}
              onclick={sidebarBrowser.selectCategory}
            >
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Pickup city</div>
        <div class={css.sideList}>
          <button
            type='button'
            class={`${css.filterRow} ${parentCss.active}`}
            data-city='all'
            aria-pressed='true'
            onclick={sidebarBrowser.selectCity}
          >
            <Icon name='truck' size={13} class={css.rowIc} />
            <span>Everywhere</span>
            <small>{activeListings.length}</small>
          </button>
          {CITIES.map((city) => {
            const count = activeListings.filter(
              (l) => l.city === city
            ).length
            return (
              <button
                type='button'
                class={css.filterRow}
                data-city={city}
                aria-pressed='false'
                onclick={sidebarBrowser.selectCity}
              >
                <Icon name='map-pin' size={13} class={css.rowIc} />
                <span>{city}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Refinements</div>
        <label class={parentCss.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-value'
            onchange={sidebarBrowser.filterByValue}
          />
          <span>Below typical price</span>
        </label>
        <label class={parentCss.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-obo'
            onchange={sidebarBrowser.toggleOboFilter}
          />
          <span>Open to offers / OBO</span>
        </label>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${parentCss.active}`}
            data-fulfillment='all'
            onclick={sidebarBrowser.selectFulfillment}
          >
            Any
          </button>
          <button
            type='button'
            class={css.segMini}
            data-fulfillment='pickup'
            onclick={sidebarBrowser.selectFulfillment}
          >
            Pickup
          </button>
          <button
            type='button'
            class={css.segMini}
            data-fulfillment='digital'
            onclick={sidebarBrowser.selectFulfillment}
          >
            Digital
          </button>
        </div>
      </div>

      <div class={css.sideFoot}>
        <button
          type='button'
          class={css.footBtn}
          id='mk-open-compare-btn'
          onclick={sidebarBrowser.openCompare}
          disabled
        >
          <Icon name='scales' size={14} />
          <span id='mk-compare-label'>Compare (0/3)</span>
        </button>
        <button
          type='button'
          class={css.footLink}
          id='mk-reset-filters-btn'
          onclick={browser.resetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )
}
