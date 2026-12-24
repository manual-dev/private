import { describe, expect, test } from 'bun:test'
import {
  DEFAULT_BAG,
  SEED_LISTINGS,
  TODAY_REF_ISO,
  assessPrice,
  computeBagSummary,
  extractExcerpt,
  filterAndSortListings,
  formatListingPrice,
  formatMoney,
  formatRelativeTime,
  serializeInitialData
} from './data.ts'

describe('Marketplace data helpers', () => {
  test('currency formatting converts accurately and handles special modes', () => {
    expect(formatMoney(100, 'USD')).toBe('$100')
    expect(formatMoney(100, 'EUR')).toBe('€92')
    expect(formatMoney(100, 'GBP')).toBe('£79')

    const sale = SEED_LISTINGS.find((l) => l.id === 'mk-1')!
    const trade = SEED_LISTINGS.find((l) => l.id === 'mk-11')!
    const free = SEED_LISTINGS.find((l) => l.id === 'mk-12')!
    const iso = SEED_LISTINGS.find((l) => l.id === 'iso-1')!

    expect(formatListingPrice(sale, 'USD')).toBe('$215')
    expect(formatListingPrice(trade, 'USD')).toBe('Trade')
    expect(formatListingPrice(free, 'USD')).toBe('Free')
    expect(formatListingPrice(iso, 'USD')).toBe('Up to $380')
  })

  test('assessPrice classifies below typical, fair range, and non-priced modes', () => {
    const below = SEED_LISTINGS.find((l) => l.id === 'mk-1')!
    const fair = SEED_LISTINGS.find((l) => l.id === 'mk-5')!
    const free = SEED_LISTINGS.find((l) => l.id === 'mk-12')!

    expect(assessPrice(below).tone).toBe('good')
    expect(assessPrice(below).label).toContain('Below typical')
    expect(assessPrice(fair).tone).toBe('fair')
    expect(assessPrice(fair).label).toContain('Fair range')
    expect(assessPrice(free).tone).toBe('none')
  })

  test('filterAndSortListings separates ISO board from active listings and filters facets', () => {
    const base = {
      mode: 'all' as const,
      category: 'all' as const,
      city: 'all',
      fulfillment: 'all' as const,
      search: '',
      belowTypicalOnly: false,
      oboOnly: false,
      sort: 'newest' as const
    }

    const active = filterAndSortListings(SEED_LISTINGS, base, 'grid')
    const iso = filterAndSortListings(SEED_LISTINGS, base, 'iso')
    expect(active.every((l) => l.mode !== 'iso')).toBe(true)
    expect(iso.every((l) => l.mode === 'iso')).toBe(true)
    expect(active.length).toBe(12)
    expect(iso.length).toBe(4)

    expect(
      filterAndSortListings(
        SEED_LISTINGS,
        { ...base, mode: 'digital' },
        'grid'
      ).length
    ).toBe(3)
    expect(
      filterAndSortListings(
        SEED_LISTINGS,
        { ...base, city: 'Tbilisi' },
        'grid'
      ).length
    ).toBe(2)
    expect(
      filterAndSortListings(
        SEED_LISTINGS,
        { ...base, belowTypicalOnly: true },
        'grid'
      ).every((l) => assessPrice(l).tone === 'good')
    ).toBe(true)
    expect(
      filterAndSortListings(
        SEED_LISTINGS,
        { ...base, search: 'spacebar' },
        'grid'
      ).map((l) => l.id)
    ).toEqual(['mk-1'])

    const asc = filterAndSortListings(
      SEED_LISTINGS,
      { ...base, sort: 'price-asc' },
      'list'
    )
    expect(asc[0]!.priceUsd).toBeLessThanOrEqual(
      asc[asc.length - 1]!.priceUsd
    )
  })

  test('computeBagSummary calculates shipping vs digital totals', () => {
    const digitalOnly = computeBagSummary(
      DEFAULT_BAG,
      SEED_LISTINGS,
      'USD'
    )
    expect(digitalOnly.count).toBe(1)
    expect(digitalOnly.subtotalUsd).toBe(16)
    expect(digitalOnly.shippingUsd).toBe(0)
    expect(digitalOnly.formattedShipping).toBe('Free')

    const withShip = computeBagSummary(
      [
        { listingId: 'mk-1', fulfillment: 'shipping' },
        { listingId: 'mk-4', fulfillment: 'shipping' }
      ],
      SEED_LISTINGS,
      'USD'
    )
    expect(withShip.subtotalUsd).toBe(635)
    expect(withShip.shippingUsd).toBe(40)
    expect(withShip.totalUsd).toBe(675)
  })

  test('relative time, word-snapped excerpt, and initial serialization work cleanly', () => {
    const nowMs = new Date(TODAY_REF_ISO).getTime()
    expect(formatRelativeTime('2026-12-23T17:30:00Z', nowMs)).toBe(
      '30m ago'
    )
    expect(formatRelativeTime('2026-12-23T14:00:00Z', nowMs)).toBe(
      '4h ago'
    )
    expect(formatRelativeTime('2026-12-21T18:00:00Z', nowMs)).toBe(
      '2d ago'
    )

    const ex = extractExcerpt(
      'One two three four five six seven eight nine',
      18
    )
    expect(ex.endsWith('…')).toBe(true)
    expect(ex).not.toContain('fo…')

    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.listings.length).toBe(SEED_LISTINGS.length)
  })
})
