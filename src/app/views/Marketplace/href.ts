import { getContext } from '#context'
import { CATEGORY_META, MODE_META } from './meta.ts'

import type {
  CurrencyCode,
  FulfillmentType,
  ListingCategory,
  ListingMode,
  MarketFilters,
  SortMode
} from './types.ts'

export interface MarketQueryState extends MarketFilters {
  currency: CurrencyCode
  seller: string
}

const VALID_MODES = new Set<string>([
  'all',
  'sale',
  'digital',
  'trade',
  'free'
])
const VALID_FULFILLMENTS = new Set<string>([
  'all',
  'pickup',
  'digital'
])
const VALID_SORTS = new Set<string>([
  'newest',
  'value',
  'price-asc',
  'price-desc'
])
const VALID_CURRENCIES = new Set<string>(['USD', 'EUR', 'GBP'])

export function parseMarketQuery(): MarketQueryState {
  const url = new URL(getContext().request.url)
  const sp = url.searchParams
  const rawMode = sp.get('mode') ?? 'all'
  const rawCategory = sp.get('category') ?? 'all'
  const rawFulfillment = sp.get('fulfillment') ?? 'all'
  const rawSort = sp.get('sort') ?? 'newest'
  const rawCurrency = sp.get('currency') ?? 'USD'

  return {
    mode: VALID_MODES.has(rawMode)
      ? (rawMode as 'all' | ListingMode)
      : 'all',
    category:
      rawCategory === 'all' || rawCategory in CATEGORY_META
        ? (rawCategory as 'all' | ListingCategory)
        : 'all',
    city: sp.get('city') || 'all',
    fulfillment: VALID_FULFILLMENTS.has(rawFulfillment)
      ? (rawFulfillment as 'all' | FulfillmentType)
      : 'all',
    search: sp.get('q') ?? '',
    belowTypicalOnly: sp.get('value') === '1',
    oboOnly: sp.get('obo') === '1',
    sort: VALID_SORTS.has(rawSort) ? (rawSort as SortMode) : 'newest',
    currency: VALID_CURRENCIES.has(rawCurrency)
      ? (rawCurrency as CurrencyCode)
      : 'USD',
    seller: (sp.get('seller') ?? '').trim()
  }
}

export function buildMarketHref(
  basePath: string,
  query: MarketQueryState,
  overrides: Partial<MarketQueryState> = {}
): string {
  const next: MarketQueryState = { ...query, ...overrides }
  const params = new URLSearchParams()

  if (next.mode !== 'all') {
    params.set('mode', next.mode)
  }

  if (next.category !== 'all') {
    params.set('category', next.category)
  }

  if (next.city !== 'all') {
    params.set('city', next.city)
  }

  if (next.fulfillment !== 'all') {
    params.set('fulfillment', next.fulfillment)
  }

  if (next.search.trim()) {
    params.set('q', next.search.trim())
  }

  if (next.belowTypicalOnly) {
    params.set('value', '1')
  }

  if (next.oboOnly) {
    params.set('obo', '1')
  }

  if (next.seller) {
    params.set('seller', next.seller)
  }

  if (next.sort !== 'newest') {
    params.set('sort', next.sort)
  }

  if (next.currency !== 'USD') {
    params.set('currency', next.currency)
  }

  const qs = params.toString()

  return qs ? `${basePath}?${qs}` : basePath
}

export function listingHref(
  itemId: string,
  query?: MarketQueryState
): string {
  const base = `/marketplace/item/${encodeURIComponent(itemId)}`

  return query && query.currency !== 'USD'
    ? `${base}?currency=${query.currency}`
    : base
}

export function describeActiveFilters(
  query: MarketQueryState
): string[] {
  const chips: string[] = []

  if (query.mode !== 'all') {
    chips.push(MODE_META[query.mode].label)
  }

  if (query.category !== 'all') {
    chips.push(CATEGORY_META[query.category].label)
  }

  if (query.city !== 'all') {
    chips.push(query.city)
  }

  if (query.fulfillment !== 'all') {
    chips.push(query.fulfillment === 'pickup' ? 'Pickup' : 'Digital')
  }

  if (query.belowTypicalOnly) {
    chips.push('Below typical price')
  }

  if (query.oboOnly) {
    chips.push('OBO')
  }

  if (query.seller) {
    chips.push(`Seller: ${query.seller}`)
  }

  if (query.search.trim()) {
    chips.push(`“${query.search.trim()}”`)
  }

  return chips
}

export function hasActiveFilters(query: MarketQueryState): boolean {
  return describeActiveFilters(query).length > 0
}
