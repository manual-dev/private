import { getContext } from '#context'
import { CATEGORY_META } from './meta.ts'

import type {
  CurrencyCode,
  FulfillmentType,
  ListingCategory,
  ListingMode,
  SortMode
} from './types.ts'
import type { MarketQueryState } from './href.ts'

export {
  buildMarketHref,
  describeActiveFilters,
  hasActiveFilters,
  listingHref
} from './href.ts'
export type { MarketQueryState } from './href.ts'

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
      : 'USD'
  }
}
