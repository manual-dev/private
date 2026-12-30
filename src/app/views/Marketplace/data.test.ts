import { describe, expect, test } from 'bun:test'
import { TODAY_REF_ISO } from './meta.ts'
import type { Listing } from './types.ts'
import {
  assessPrice,
  computeBagSummary,
  extractExcerpt,
  filterAndSortListings,
  formatListingPrice,
  formatMoney,
  formatRelativeTime
} from './utils.ts'

const FIXTURE_LISTINGS: Listing[] = [
  {
    id: 'mk-1',
    title: 'Split Mechanical Keyboard',
    mode: 'sale',
    category: 'keyboards',
    priceUsd: 215,
    typicalLowUsd: 240,
    typicalHighUsd: 310,
    obo: true,
    condition: 'good',
    fulfillment: ['pickup', 'shipping'],
    city: 'Tbilisi',
    sellerId: 's1',
    postedAt: '2026-12-23T16:00:00Z',
    flaws: 'Gloss on spacebar thumb edge.',
    included: ['TRRS cable'],
    provenance: 'Built from kit in 2024.',
    images: [],
    description: 'Quiet tactile switches.',
    qa: []
  },
  {
    id: 'mk-2',
    title: 'Offline Synth Patch Book',
    mode: 'digital',
    category: 'software',
    priceUsd: 16,
    typicalLowUsd: 14,
    typicalHighUsd: 22,
    obo: false,
    condition: 'drm-free',
    fulfillment: ['digital'],
    sellerId: 's2',
    postedAt: '2026-12-23T12:00:00Z',
    flaws: 'None — PDF and patches.',
    included: ['PDF'],
    provenance: 'Self-published.',
    images: [],
    description: 'Ambient patches.',
    qa: []
  },
  {
    id: 'mk-3',
    title: 'Studio Monitor Stands',
    mode: 'trade',
    category: 'displays',
    priceUsd: 0,
    obo: false,
    condition: 'well-loved',
    fulfillment: ['pickup'],
    city: 'Tbilisi',
    sellerId: 's1',
    postedAt: '2026-12-22T18:00:00Z',
    flaws: 'Scratched base.',
    included: ['Pair of stands'],
    provenance: 'Studio move.',
    tradeFor: 'Field recorder',
    images: [],
    description: 'Heavy steel.',
    qa: []
  },
  {
    id: 'mk-4',
    title: 'Spare Keycap Set',
    mode: 'free',
    category: 'keyboards',
    priceUsd: 0,
    obo: false,
    condition: 'good',
    fulfillment: ['pickup'],
    city: 'London',
    sellerId: 's2',
    postedAt: '2026-12-21T18:00:00Z',
    flaws: 'Missing F12 cap.',
    included: ['Tray'],
    provenance: 'Drawer clearout.',
    images: [],
    description: 'PBT dye-sub.',
    qa: []
  },
  {
    id: 'iso-1',
    title: 'ISO: Matte 27-inch Display',
    mode: 'iso',
    category: 'displays',
    priceUsd: 380,
    obo: false,
    condition: 'good',
    fulfillment: ['pickup'],
    city: 'Berlin',
    sellerId: 's2',
    postedAt: '2026-12-20T18:00:00Z',
    flaws: 'No dead pixels preferred.',
    included: ['Power cable'],
    provenance: 'Needed for color work.',
    images: [],
    description: 'IPS or OLED.',
    qa: []
  }
]

describe('Marketplace helper utilities', () => {
  test('currency formatting converts accurately and handles special modes', () => {
    expect(formatMoney(100, 'USD')).toBe('$100')
    expect(formatMoney(100, 'EUR')).toBe('€92')
    expect(formatMoney(100, 'GBP')).toBe('£79')

    expect(formatListingPrice(FIXTURE_LISTINGS[0]!, 'USD')).toBe(
      '$215'
    )
    expect(formatListingPrice(FIXTURE_LISTINGS[2]!, 'USD')).toBe(
      'Trade'
    )
    expect(formatListingPrice(FIXTURE_LISTINGS[3]!, 'USD')).toBe(
      'Free'
    )
    expect(formatListingPrice(FIXTURE_LISTINGS[4]!, 'USD')).toBe(
      'Up to $380'
    )
  })

  test('assessPrice classifies below typical, fair range, and non-priced modes', () => {
    expect(assessPrice(FIXTURE_LISTINGS[0]!).tone).toBe('good')
    expect(assessPrice(FIXTURE_LISTINGS[0]!).label).toContain(
      'Below typical'
    )
    expect(assessPrice(FIXTURE_LISTINGS[1]!).tone).toBe('fair')
    expect(assessPrice(FIXTURE_LISTINGS[1]!).label).toContain(
      'Fair range'
    )
    expect(assessPrice(FIXTURE_LISTINGS[3]!).tone).toBe('none')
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

    const active = filterAndSortListings(
      FIXTURE_LISTINGS,
      base,
      'grid'
    )
    const iso = filterAndSortListings(FIXTURE_LISTINGS, base, 'iso')
    expect(active.every((l) => l.mode !== 'iso')).toBe(true)
    expect(iso.every((l) => l.mode === 'iso')).toBe(true)
    expect(active.length).toBe(4)
    expect(iso.length).toBe(1)

    expect(
      filterAndSortListings(
        FIXTURE_LISTINGS,
        { ...base, mode: 'digital' },
        'grid'
      ).length
    ).toBe(1)
    expect(
      filterAndSortListings(
        FIXTURE_LISTINGS,
        { ...base, city: 'Tbilisi' },
        'grid'
      ).length
    ).toBe(2)
    expect(
      filterAndSortListings(
        FIXTURE_LISTINGS,
        { ...base, belowTypicalOnly: true },
        'grid'
      ).every((l) => assessPrice(l).tone === 'good')
    ).toBe(true)
    expect(
      filterAndSortListings(
        FIXTURE_LISTINGS,
        { ...base, search: 'spacebar' },
        'grid'
      ).map((l) => l.id)
    ).toEqual(['mk-1'])

    const asc = filterAndSortListings(
      FIXTURE_LISTINGS,
      { ...base, sort: 'price-asc' },
      'list'
    )
    expect(asc[0]!.priceUsd).toBeLessThanOrEqual(
      asc[asc.length - 1]!.priceUsd
    )
  })

  test('computeBagSummary calculates shipping vs digital totals', () => {
    const digitalOnly = computeBagSummary(
      [{ listingId: 'mk-2', fulfillment: 'digital' }],
      FIXTURE_LISTINGS,
      'USD'
    )
    expect(digitalOnly.count).toBe(1)
    expect(digitalOnly.subtotalUsd).toBe(16)
    expect(digitalOnly.shippingUsd).toBe(0)
    expect(digitalOnly.formattedShipping).toBe('Free')

    const withShip = computeBagSummary(
      [
        { listingId: 'mk-1', fulfillment: 'shipping' },
        { listingId: 'mk-3', fulfillment: 'shipping' }
      ],
      FIXTURE_LISTINGS,
      'USD'
    )
    expect(withShip.subtotalUsd).toBe(215)
    expect(withShip.shippingUsd).toBe(40)
    expect(withShip.totalUsd).toBe(255)
  })

  test('relative time and word-snapped excerpt work cleanly', () => {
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
  })
})
