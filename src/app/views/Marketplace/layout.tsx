import { getContext } from '#context'
import { asRoot, rawId, surql } from '#database'
import { Icon } from '#ui'

import { CommandPalette } from '#sense'
import Shell from '../Shell/index.tsx'
import { Window, WindowSidebar } from '../Window/index.tsx'
import { BagDrawer } from './BagDrawer/index.tsx'
import { Catalog } from './Catalog/index.tsx'
import { CompareDialog } from './CompareDialog/index.tsx'
import { DetailView } from './Detail/DetailView.tsx'
import { LedgerView } from './Ledger/LedgerView.tsx'
import { OfferDialog } from './OfferDialog/index.tsx'
import { SavedView } from './Saved/SavedView.tsx'
import { SellListingDialog } from './SellListingDialog/index.tsx'
import { Sidebar } from './Sidebar/index.tsx'
import { Topbar } from './Topbar/index.tsx'
import { WantedView } from './Wanted/WantedView.tsx'
import * as css from './style.css'

const COMPARE_COOKIE = 'mk_compare'
const MAX_COMPARE = 3

const VALID_MODES = new Set([
  'all',
  'sale',
  'digital',
  'trade',
  'free'
])
const VALID_FULFILLMENTS = new Set(['all', 'pickup', 'digital'])
const VALID_SORTS = new Set([
  'newest',
  'value',
  'price-asc',
  'price-desc'
])
const VALID_CURRENCIES = new Set(['USD', 'EUR', 'GBP'])

const MODE_LABELS: Record<string, string> = {
  sale: 'For sale',
  trade: 'Trade',
  free: 'Free',
  digital: 'Digital',
  iso: 'Wanted (ISO)'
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

const SPRITE_ICONS = [
  'storefront',
  'shopping-bag',
  'tag',
  'package',
  'truck',
  'arrows-left-right',
  'handshake',
  'shield-check',
  'bookmark-simple',
  'chat-circle',
  'magnifying-glass',
  'sliders-horizontal',
  'grid-four',
  'list',
  'plus',
  'check',
  'x',
  'map-pin',
  'clock',
  'copy',
  'trash',
  'pencil-simple',
  'corners-out',
  'sidebar',
  'leaf',
  'scales',
  'info',
  'arrow-left',
  'arrow-right',
  'seal-check',
  'minus'
] as const

interface LayoutListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  typicalLowUsd?: number
  typicalHighUsd?: number
  obo: boolean
  condition: string
  fulfillment: string[]
  city?: string
  sellerId: string
  postedAt: string
  flaws: string
  included: string[]
  provenance: string
  tradeFor?: string
  images: string[]
  description: string
}

interface QueryState {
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

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readCompareIds(cookieHeader: string): string[] {
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    if (part.slice(0, idx).trim() === COMPARE_COOKIE) {
      const raw = decodeURIComponent(part.slice(idx + 1).trim())
      return raw
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
        .slice(0, MAX_COMPARE)
    }
  }
  return []
}

function parseQuery(requestUrl: string): QueryState {
  const sp = new URL(requestUrl).searchParams
  const rawMode = sp.get('mode') ?? 'all'
  const rawCategory = sp.get('category') ?? 'all'
  const rawFulfillment = sp.get('fulfillment') ?? 'all'
  const rawSort = sp.get('sort') ?? 'newest'
  const rawCurrency = sp.get('currency') ?? 'USD'

  return {
    mode: VALID_MODES.has(rawMode) ? rawMode : 'all',
    category:
      rawCategory === 'all' || rawCategory in CATEGORY_LABELS
        ? rawCategory
        : 'all',
    city: sp.get('city') || 'all',
    fulfillment: VALID_FULFILLMENTS.has(rawFulfillment)
      ? rawFulfillment
      : 'all',
    search: sp.get('q') ?? '',
    belowTypicalOnly: sp.get('value') === '1',
    oboOnly: sp.get('obo') === '1',
    sort: VALID_SORTS.has(rawSort) ? rawSort : 'newest',
    currency: VALID_CURRENCIES.has(rawCurrency) ? rawCurrency : 'USD',
    seller: (sp.get('seller') ?? '').trim()
  }
}

function buildHref(basePath: string, query: QueryState): string {
  const params = new URLSearchParams()
  if (query.sort !== 'newest') params.set('sort', query.sort)
  if (query.currency !== 'USD') params.set('currency', query.currency)
  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

function describeActiveFilters(query: QueryState): string[] {
  const chips: string[] = []
  if (query.mode !== 'all')
    chips.push(MODE_LABELS[query.mode] ?? query.mode)
  if (query.category !== 'all') {
    chips.push(CATEGORY_LABELS[query.category] ?? query.category)
  }
  if (query.city !== 'all') chips.push(query.city)
  if (query.fulfillment !== 'all') {
    chips.push(query.fulfillment === 'pickup' ? 'Pickup' : 'Digital')
  }
  if (query.belowTypicalOnly) chips.push('Below typical price')
  if (query.oboOnly) chips.push('OBO')
  if (query.seller) chips.push(`Seller: ${query.seller}`)
  if (query.search.trim()) chips.push(`“${query.search.trim()}”`)
  return chips
}

function isBelowTypical(item: LayoutListing): boolean {
  if (
    item.mode === 'free' ||
    item.mode === 'trade' ||
    item.mode === 'iso' ||
    item.typicalLowUsd == null ||
    item.typicalHighUsd == null ||
    item.typicalHighUsd <= item.typicalLowUsd
  ) {
    return false
  }
  return item.priceUsd < item.typicalLowUsd
}

function filterListings(
  listings: LayoutListing[],
  filters: QueryState,
  view: 'grid' | 'list' | 'iso'
): LayoutListing[] {
  const q = filters.search.trim().toLowerCase()
  return listings.filter((item) => {
    if (view === 'iso') {
      if (item.mode !== 'iso') return false
    } else if (filters.mode !== 'all') {
      if (item.mode !== filters.mode) return false
    } else if (item.mode === 'iso') {
      return false
    }
    if (
      filters.category !== 'all' &&
      item.category !== filters.category
    ) {
      return false
    }
    if (filters.city !== 'all' && item.city !== filters.city) {
      return false
    }
    if (
      filters.fulfillment !== 'all' &&
      !item.fulfillment.includes(filters.fulfillment)
    ) {
      return false
    }
    if (filters.belowTypicalOnly && !isBelowTypical(item)) {
      return false
    }
    if (filters.oboOnly && !item.obo) return false
    if (q) {
      const hay = [
        item.title,
        item.category,
        item.mode,
        item.city ?? '',
        item.description,
        item.flaws,
        item.provenance,
        item.tradeFor ?? '',
        ...item.included
      ]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

function queryListingsBySort(sort: string) {
  if (sort === 'price-asc') {
    return surql<Record<string, unknown>>`
      SELECT * FROM marketplace_listing ORDER BY price_usd ASC, posted_at DESC
    `
  }
  if (sort === 'price-desc') {
    return surql<Record<string, unknown>>`
      SELECT * FROM marketplace_listing ORDER BY price_usd DESC, posted_at DESC
    `
  }
  return surql<Record<string, unknown>>`
    SELECT * FROM marketplace_listing ORDER BY posted_at DESC
  `
}

async function listAllListings(
  sort: string
): Promise<LayoutListing[]> {
  const [rows, err] = await queryListingsBySort(sort)
  if (err) {
    throw err
  }
  const list = rows.map((row) => ({
    id: rawId(row.id),
    title: String(row.title ?? ''),
    mode: String(row.mode ?? 'sale'),
    category: String(row.category ?? ''),
    priceUsd: Number(row.price_usd ?? row.price ?? 0),
    typicalLowUsd:
      row.typical_low_usd == null
        ? undefined
        : Number(row.typical_low_usd),
    typicalHighUsd:
      row.typical_high_usd == null
        ? undefined
        : Number(row.typical_high_usd),
    obo: row.obo === true || Number(row.obo) === 1,
    condition: String(row.condition ?? ''),
    fulfillment: Array.isArray(row.fulfillment)
      ? (row.fulfillment as string[])
      : parseJson<string[]>(
          String(row.fulfillment_json ?? '[]'),
          ['pickup']
        ),
    city: row.city == null ? undefined : String(row.city),
    sellerId: rawId(row.seller ?? row.seller_id),
    postedAt: String(row.posted_at ?? ''),
    flaws: String(row.flaws ?? ''),
    included: Array.isArray(row.included)
      ? (row.included as string[])
      : parseJson<string[]>(
          String(row.included_json ?? '[]'),
          []
        ),
    provenance: String(row.provenance ?? ''),
    tradeFor:
      row.trade_for == null ? undefined : String(row.trade_for),
    images: Array.isArray(row.images)
      ? (row.images as string[])
      : parseJson<string[]>(String(row.images_json ?? '[]'), []),
    description: String(row.description ?? '')
  }))
  if (sort === 'value') {
    const score = (l: LayoutListing) => {
      if (
        l.mode === 'free' ||
        l.mode === 'trade' ||
        l.mode === 'iso' ||
        l.typicalLowUsd == null ||
        l.typicalHighUsd == null ||
        l.typicalHighUsd <= l.typicalLowUsd
      ) {
        return 0
      }
      if (l.priceUsd < l.typicalLowUsd) return 2
      if (l.priceUsd <= l.typicalHighUsd) return 1
      return 0
    }
    list.sort((a, b) => score(b) - score(a))
  }
  return list
}

async function listSavedIds(): Promise<string[]> {
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown }>`
      SELECT out FROM bookmarked WHERE record::tb(out) = 'marketplace_listing'
    `
  )
  if (err) {
    throw err
  }
  return rows.map((r) => rawId(r.out))
}

async function listBagIds(): Promise<string[]> {
  const [rows, err] = await asRoot(() =>
    surql<{ listing: unknown; listing_id?: string }>`
      SELECT listing, listing_id FROM marketplace_bag_item
    `
  )
  if (err) {
    throw err
  }
  return rows.map((r) => rawId(r.listing ?? r.listing_id))
}

export async function MarketLayout({
  mode,
  itemId = ''
}: {
  mode: 'grid' | 'list' | 'iso' | 'saved' | 'detail'
  itemId?: string
}) {
  const ctx = getContext()
  const rawQuery = parseQuery(ctx.request.url)
  const query =
    mode === 'iso' ? { ...rawQuery, mode: 'all' } : rawQuery

  const [allListings, savedIds, bagIds] = await Promise.all([
    listAllListings(
      mode === 'saved' || mode === 'detail' ? 'newest' : query.sort
    ),
    listSavedIds(),
    listBagIds()
  ])

  const compareIds = readCompareIds(
    ctx.request.headers.get('cookie') ?? ''
  )
  const activeListings = allListings.filter(
    (item) => item.mode !== 'iso'
  )
  const isoListings = allListings.filter(
    (item) => item.mode === 'iso'
  )

  let basePath = '/marketplace'
  let count = activeListings.length
  let content: unknown = null

  if (mode === 'grid') {
    const sellerScoped = query.seller
      ? activeListings.filter(
          (item) => item.sellerId === query.seller
        )
      : activeListings
    const filtered = filterListings(sellerScoped, query, 'grid')
    count = filtered.length
    content = (
      <Catalog
        listings={filtered}
        query={query}
        totalActive={activeListings.length}
        isoCount={isoListings.length}
        savedIds={savedIds}
      />
    )
  } else if (mode === 'list') {
    basePath = '/marketplace/ledger'
    const filtered = filterListings(activeListings, query, 'list')
    count = filtered.length
    content = (
      <LedgerView
        listings={filtered}
        totalActive={activeListings.length}
        isoCount={isoListings.length}
        sort={query.sort}
        currency={query.currency}
      />
    )
  } else if (mode === 'iso') {
    basePath = '/marketplace/wanted'
    const filtered = filterListings(isoListings, query, 'iso')
    count = filtered.length
    content = (
      <WantedView
        listings={filtered}
        totalActive={activeListings.length}
        isoCount={isoListings.length}
        sort={query.sort}
        currency={query.currency}
      />
    )
  } else if (mode === 'saved') {
    basePath = '/marketplace/saved'
    const savedSet = new Set(savedIds)
    count = allListings.filter((item) => savedSet.has(item.id)).length
    content = (
      <SavedView
        allListings={allListings}
        savedIds={savedIds}
        currency={query.currency}
      />
    )
  } else {
    const exists = allListings.some((item) => item.id === itemId)
    if (!exists) {
      ctx.statusCode = 404
      count = 0
    } else {
      count = activeListings.length
    }
    content = (
      <DetailView
        itemId={itemId}
        allListings={allListings}
        savedIds={savedIds}
        bagListingIds={bagIds}
        currency={query.currency}
      />
    )
  }

  const activeFilters = describeActiveFilters(query)
  const filterBasePath = mode === 'detail' ? '/marketplace' : basePath

  return (
    <Shell>
      <div
        class={css.root}
        id='marketplace-root'
        data-view={mode}
        data-base-path={filterBasePath}
        data-mode={query.mode}
        data-category={query.category}
        data-city={query.city}
        data-fulfillment={query.fulfillment}
        data-sort={query.sort}
        data-currency={query.currency}
        data-below-typical={query.belowTypicalOnly ? 'true' : 'false'}
        data-obo={query.oboOnly ? 'true' : 'false'}
        data-search={query.search}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Marketplace sidebar'
              title='Marketplace'
              count={count}
              countId='mk-side-count'
            >
              <Sidebar
                activeListings={activeListings}
                isoCount={isoListings.length}
                savedCount={savedIds.length}
                bagCount={bagIds.length}
                compareCount={compareIds.length}
                activeView={mode}
                basePath={filterBasePath}
                query={query}
              />
            </WindowSidebar>
          }
          header={
            <Topbar
              activeView={mode}
              query={query}
              bagCount={bagIds.length}
            />
          }
        >
          {mode !== 'detail' && activeFilters.length > 0 ? (
            <div
              class={css.filterRibbon}
              id='mk-filter-ribbon'
            >
              <span id='mk-filter-ribbon-label'>
                Filtered by: {activeFilters.join(' · ')}
              </span>
              <a
                href={buildHref(filterBasePath, query)}
                class={css.ribbonClear}
                id='mk-ribbon-clear-btn'
              >
                Clear
              </a>
            </div>
          ) : null}

          <section
            class={css.stage}
            id='mk-stage'
            aria-label='Marketplace listings'
          >
            {content}
          </section>
        </Window>

        <BagDrawer />
        <SellListingDialog />
        <OfferDialog />
        <CompareDialog />
        <CommandPalette
          id='mk-palette'
          label='Search marketplace and commands'
          placeholder='Search items, flaws, cities, or actions…'
          openEvent='marketplace:open-palette'
          items={[
            {
              id: 'post',
              label: 'Post a listing',
              hint: 'Action',
              event: 'marketplace:open-sell',
              searchText: 'post new listing create sell'
            },
            {
              id: 'bag',
              label: 'Open bag',
              hint: 'Action',
              event: 'marketplace:open-bag',
              searchText: 'open shopping bag cart'
            }
          ]}
        />

        <div
          hidden
          aria-hidden='true'
        >
          {SPRITE_ICONS.map((name) => (
            <Icon
              name={name}
              size={14}
            />
          ))}
        </div>
      </div>
    </Shell>
  )
}
