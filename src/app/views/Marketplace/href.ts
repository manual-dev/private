import { CATEGORY_META, MODE_META } from './data.ts'

import type {
  CurrencyCode,
  MarketFilters
} from './data.ts'

export interface MarketQueryState extends MarketFilters {
  currency: CurrencyCode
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

  if (query.search.trim()) {
    chips.push(`“${query.search.trim()}”`)
  }

  return chips
}

export function hasActiveFilters(query: MarketQueryState): boolean {
  return describeActiveFilters(query).length > 0
}
