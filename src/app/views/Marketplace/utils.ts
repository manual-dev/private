import { DEFAULT_BAG, DEFAULT_COMPARE, DEFAULT_SAVED, SEED_LISTINGS } from './listings.ts'
import { CITIES, CURRENCY_META, TODAY_REF_ISO } from './meta.ts'
import { SELLERS } from './sellers.ts'
import type { BagItem, CurrencyCode, Listing, MarketFilters, MarketInitialPayload, MarketView, PriceAssessment, SortMode } from './types.ts'

const HTML_ESCAPE_RE = /[&<>"']/g
const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    HTML_ESCAPE_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch
  )
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode = 'USD'
): string {
  const meta = CURRENCY_META[currency]
  const converted = Math.round(amountUsd * meta.rate)
  return `${meta.symbol}${converted.toLocaleString('en-US')}`
}

export function formatListingPrice(
  item: Listing,
  currency: CurrencyCode = 'USD'
): string {
  if (item.mode === 'free') return 'Free'
  if (item.mode === 'trade') return 'Trade'
  if (item.mode === 'iso')
    return `Up to ${formatMoney(item.priceUsd, currency)}`
  return formatMoney(item.priceUsd, currency)
}

export function formatRelativeTime(
  iso: string,
  nowMs: number = new Date(TODAY_REF_ISO).getTime()
): string {
  const diffMin = Math.max(
    1,
    Math.round((nowMs - new Date(iso).getTime()) / 60000)
  )
  if (diffMin < 60) return `${diffMin}m ago`
  const diffH = Math.round(diffMin / 60)
  if (diffH < 24) return `${diffH}h ago`
  const diffD = Math.round(diffH / 24)
  return `${diffD}d ago`
}

export function assessPrice(
  item: Listing,
  currency: CurrencyCode = 'USD'
): PriceAssessment {
  if (
    item.mode === 'free' ||
    item.mode === 'trade' ||
    item.mode === 'iso' ||
    item.typicalLowUsd == null ||
    item.typicalHighUsd == null ||
    item.typicalHighUsd <= item.typicalLowUsd
  ) {
    return { label: '', tone: 'none', positionPct: 50 }
  }
  const low = item.typicalLowUsd
  const high = item.typicalHighUsd
  const span = high - low
  const rawPct = ((item.priceUsd - low) / span) * 60 + 20
  const positionPct = Math.max(8, Math.min(92, Math.round(rawPct)))

  if (item.priceUsd < low) {
    return {
      label: `Below typical (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
      tone: 'good',
      positionPct
    }
  }
  if (item.priceUsd > high) {
    return {
      label: `Above typical (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
      tone: 'high',
      positionPct
    }
  }
  return {
    label: `Fair range (${formatMoney(low, currency)}–${formatMoney(high, currency)})`,
    tone: 'fair',
    positionPct
  }
}

export function filterAndSortListings(
  listings: Listing[],
  filters: MarketFilters,
  view: MarketView
): Listing[] {
  const q = filters.search.trim().toLowerCase()
  const filtered = listings.filter((item) => {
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
    if (filters.city !== 'all') {
      if (item.city !== filters.city) return false
    }
    if (filters.fulfillment !== 'all') {
      if (!item.fulfillment.includes(filters.fulfillment))
        return false
    }
    if (filters.belowTypicalOnly) {
      if (assessPrice(item).tone !== 'good') return false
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

  return filtered.sort((a, b) => {
    if (filters.sort === 'price-asc') return a.priceUsd - b.priceUsd
    if (filters.sort === 'price-desc') return b.priceUsd - a.priceUsd
    if (filters.sort === 'value') {
      const score = (x: Listing) =>
        assessPrice(x).tone === 'good'
          ? 2
          : assessPrice(x).tone === 'fair'
            ? 1
            : 0
      return (
        score(b) - score(a) || b.postedAt.localeCompare(a.postedAt)
      )
    }
    return b.postedAt.localeCompare(a.postedAt)
  })
}

export function computeBagSummary(
  bag: BagItem[],
  listings: Listing[],
  currency: CurrencyCode = 'USD'
): {
  count: number
  subtotalUsd: number
  shippingUsd: number
  totalUsd: number
  formattedSubtotal: string
  formattedShipping: string
  formattedTotal: string
  items: { entry: BagItem; listing: Listing }[]
} {
  const byId = new Map(listings.map((l) => [l.id, l]))
  const items: { entry: BagItem; listing: Listing }[] = []
  let subtotalUsd = 0
  let shippingUsd = 0

  for (const entry of bag) {
    const listing = byId.get(entry.listingId)
    if (!listing) continue
    items.push({ entry, listing })
    if (listing.mode === 'sale' || listing.mode === 'digital') {
      subtotalUsd += listing.priceUsd
    }
    if (entry.fulfillment === 'shipping') {
      shippingUsd += listing.category === 'displays' ? 28 : 12
    }
  }
  const totalUsd = subtotalUsd + shippingUsd
  return {
    count: items.length,
    subtotalUsd,
    shippingUsd,
    totalUsd,
    formattedSubtotal: formatMoney(subtotalUsd, currency),
    formattedShipping:
      shippingUsd === 0 ? 'Free' : formatMoney(shippingUsd, currency),
    formattedTotal: formatMoney(totalUsd, currency),
    items
  }
}

export function extractExcerpt(
  text: string,
  maxChars: number = 120
): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= maxChars) return clean
  const sliced = clean.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

export function serializeInitialData(): string {
  const payload: MarketInitialPayload = {
    sellers: SELLERS,
    listings: SEED_LISTINGS,
    cities: [...CITIES],
    todayRefIso: TODAY_REF_ISO
  }
  return JSON.stringify(payload)
}
