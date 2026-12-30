import { Icon } from '#ui'

import * as browser from './browser.ts'
import * as css from './style.css'

const MODE_FILTERS = [
  { id: 'all', label: 'All listings' },
  { id: 'sale', label: 'For sale' },
  { id: 'digital', label: 'DRM-free digital' },
  { id: 'trade', label: 'Trade / Swap' },
  { id: 'free', label: 'Free shelf' }
] as const

const CATEGORY_LABELS: Record<string, string> = {
  keyboards: 'Keyboards',
  audio: 'Audio',
  cameras: 'Cameras',
  displays: 'Displays',
  desk: 'Desk & Light',
  print: 'Print & Zines',
  software: 'Indie Digital'
}

const CITIES = [
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
] as const

export interface SidebarQueryState {
  mode: string
  category: string
  city: string
  fulfillment: string
  search: string
  belowTypicalOnly: boolean
  oboOnly: boolean
  sort: string
  currency: string
  seller: string
}

export interface SidebarListingSummary {
  mode: string
  city?: string
}

function buildMarketHref(
  basePath: string,
  query: SidebarQueryState,
  overrides: Partial<SidebarQueryState> = {}
): string {
  const next: SidebarQueryState = { ...query, ...overrides }
  const params = new URLSearchParams()

  if (next.mode !== 'all') params.set('mode', next.mode)
  if (next.category !== 'all') params.set('category', next.category)
  if (next.city !== 'all') params.set('city', next.city)
  if (next.fulfillment !== 'all')
    params.set('fulfillment', next.fulfillment)
  if (next.search.trim()) params.set('q', next.search.trim())
  if (next.belowTypicalOnly) params.set('value', '1')
  if (next.oboOnly) params.set('obo', '1')
  if (next.seller) params.set('seller', next.seller)
  if (next.sort !== 'newest') params.set('sort', next.sort)
  if (next.currency !== 'USD') params.set('currency', next.currency)

  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

function hasActiveFilters(query: SidebarQueryState): boolean {
  return (
    query.mode !== 'all' ||
    query.category !== 'all' ||
    query.city !== 'all' ||
    query.fulfillment !== 'all' ||
    query.belowTypicalOnly ||
    query.oboOnly ||
    Boolean(query.seller) ||
    Boolean(query.search.trim())
  )
}

export function Sidebar({
  activeListings,
  isoCount,
  savedCount,
  bagCount,
  compareCount = 0,
  activeView,
  basePath,
  query
}: {
  activeListings: SidebarListingSummary[]
  isoCount: number
  savedCount: number
  bagCount: number
  compareCount?: number
  activeView: string
  basePath: string
  query: SidebarQueryState
}) {
  const showReset = hasActiveFilters(query)
  const resetHref = buildMarketHref(basePath, {
    ...query,
    mode: 'all',
    category: 'all',
    city: 'all',
    fulfillment: 'all',
    search: '',
    belowTypicalOnly: false,
    oboOnly: false,
    seller: ''
  })

  return (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='mk-open-palette-btn'
        onclick={browser.openMarketPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search listings…</span>
        <kbd>⌘K</kbd>
      </button>

      <nav
        class={css.sideSection}
        aria-label='Marketplace sections'
      >
        <a
          href={buildMarketHref('/marketplace', {
            ...query,
            mode: 'all',
            category: 'all',
            city: 'all',
            fulfillment: 'all',
            search: '',
            belowTypicalOnly: false,
            oboOnly: false
          })}
          class={css.navRow}
          data-active={
            activeView === 'grid' || activeView === 'list'
              ? 'true'
              : 'false'
          }
          aria-current={
            activeView === 'grid' || activeView === 'list'
              ? 'page'
              : undefined
          }
        >
          <Icon
            name='storefront'
            size={15}
          />
          <span>All active</span>
          <small>{activeListings.length}</small>
        </a>
        <a
          href={buildMarketHref('/marketplace/wanted', {
            ...query,
            mode: 'all'
          })}
          class={css.navRow}
          data-active={activeView === 'iso' ? 'true' : 'false'}
          aria-current={activeView === 'iso' ? 'page' : undefined}
        >
          <Icon
            name='magnifying-glass'
            size={15}
          />
          <span>Wanted (ISO)</span>
          <small id='mk-side-iso-count'>{isoCount}</small>
        </a>
        <a
          href={buildMarketHref('/marketplace/saved', query)}
          class={css.navRow}
          data-active={activeView === 'saved' ? 'true' : 'false'}
          aria-current={activeView === 'saved' ? 'page' : undefined}
        >
          <Icon
            name='bookmark-simple'
            size={15}
          />
          <span>Saved</span>
          <small id='mk-side-saved-count'>{savedCount}</small>
        </a>
        <button
          type='button'
          class={css.navRow}
          id='mk-open-bag-side'
          onclick={browser.openBagDrawer}
        >
          <Icon
            name='shopping-bag'
            size={15}
          />
          <span>Bag</span>
          <small id='mk-side-bag-count'>{bagCount}</small>
        </button>
      </nav>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Type</div>
        <div class={css.sideList}>
          {MODE_FILTERS.map((m) => {
            const count =
              m.id === 'all'
                ? activeListings.length
                : activeListings.filter((l) => l.mode === m.id).length
            const active = activeView !== 'iso' && query.mode === m.id
            const targetBase =
              basePath === '/marketplace/wanted'
                ? '/marketplace'
                : basePath

            return (
              <a
                href={buildMarketHref(targetBase, query, {
                  mode: m.id
                })}
                class={css.filterRow}
                data-mode={m.id}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'page' : undefined}
              >
                <span
                  class={css.modeDot}
                  data-mode={m.id}
                />
                <span>{m.label}</span>
                <small>{count}</small>
              </a>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Categories</div>
        <div class={css.catGrid}>
          <a
            href={buildMarketHref(basePath, query, {
              category: 'all'
            })}
            class={css.catBtn}
            data-category='all'
            data-active={query.category === 'all' ? 'true' : 'false'}
          >
            All
          </a>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <a
              href={buildMarketHref(basePath, query, {
                category: key
              })}
              class={css.catBtn}
              data-category={key}
              data-active={query.category === key ? 'true' : 'false'}
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Pickup city</div>
        <div class={css.sideList}>
          <a
            href={buildMarketHref(basePath, query, { city: 'all' })}
            class={css.filterRow}
            data-city='all'
            data-active={query.city === 'all' ? 'true' : 'false'}
          >
            <Icon
              name='truck'
              size={13}
              class={css.rowIc}
            />
            <span>Everywhere</span>
            <small>{activeListings.length}</small>
          </a>
          {CITIES.map((city) => {
            const count = activeListings.filter(
              (l) => l.city === city
            ).length
            const active = query.city === city

            return (
              <a
                href={buildMarketHref(basePath, query, { city })}
                class={css.filterRow}
                data-city={city}
                data-active={active ? 'true' : 'false'}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class={css.rowIc}
                />
                <span>{city}</span>
                <small>{count}</small>
              </a>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Refinements</div>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-value'
            checked={query.belowTypicalOnly}
            data-href={buildMarketHref(basePath, query, {
              belowTypicalOnly: !query.belowTypicalOnly
            })}
            onchange={browser.navigateFilterToggle}
          />
          <span>Below typical price</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-obo'
            checked={query.oboOnly}
            data-href={buildMarketHref(basePath, query, {
              oboOnly: !query.oboOnly
            })}
            onchange={browser.navigateFilterToggle}
          />
          <span>Open to offers / OBO</span>
        </label>
        <div class={css.prefPair}>
          <a
            href={buildMarketHref(basePath, query, {
              fulfillment: 'all'
            })}
            class={css.segMini}
            data-fulfillment='all'
            data-active={
              query.fulfillment === 'all' ? 'true' : 'false'
            }
          >
            Any
          </a>
          <a
            href={buildMarketHref(basePath, query, {
              fulfillment: 'pickup'
            })}
            class={css.segMini}
            data-fulfillment='pickup'
            data-active={
              query.fulfillment === 'pickup' ? 'true' : 'false'
            }
          >
            Pickup
          </a>
          <a
            href={buildMarketHref(basePath, query, {
              fulfillment: 'digital'
            })}
            class={css.segMini}
            data-fulfillment='digital'
            data-active={
              query.fulfillment === 'digital' ? 'true' : 'false'
            }
          >
            Digital
          </a>
        </div>
      </div>

      <div class={css.sideFoot}>
        <button
          type='button'
          class={css.footBtn}
          id='mk-open-compare-btn'
          disabled={compareCount === 0}
          onclick={browser.openCompareModal}
        >
          <Icon
            name='scales'
            size={14}
          />
          <span id='mk-compare-label'>
            Compare ({compareCount}/3)
          </span>
        </button>
        {showReset ? (
          <a
            href={resetHref}
            class={css.footLink}
            id='mk-reset-filters-btn'
          >
            Reset filters
          </a>
        ) : null}
      </div>
    </div>
  )
}
