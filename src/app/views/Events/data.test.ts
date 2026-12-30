import { describe, expect, test } from 'bun:test'
import { CITY_COORDS, TODAY_REF_ISO } from './meta.ts'
import { buildQrSvg, generateQrMatrix } from './qr.ts'
import type { RsvpRecord, TempoEvent } from './types.ts'
import {
  addDaysKey,
  buildIcs,
  dateFromLocalInput,
  detectConflicts,
  escapeIcs,
  extractSummary,
  filterAndSortEvents,
  formatCountdown,
  formatDuration,
  formatTimeOnly,
  getMonthGridCells,
  getParts,
  getWeekStartKey,
  isEventFull,
  layoutOverlaps,
  passCodeFor,
  projectGeoPoint
} from './utils.ts'

const FIXTURE_EVENTS: TempoEvent[] = [
  {
    id: 'ev-1',
    title: 'Quiet UI Salon: Dark Surfaces & Night Reading',
    format: 'hybrid',
    topic: 'design',
    start: '2026-12-20T14:00:00Z',
    durationMin: 120,
    hostId: 'maya',
    city: 'Tbilisi',
    venue: 'Fabrika Courtyard Hall',
    capacity: 60,
    goingCount: 48,
    privateCount: 11,
    listedGuests: ['maya'],
    price: 'Free',
    access: ['captions'],
    image: '',
    desc: 'Reading themes salon.',
    runOfShow: [],
    qa: []
  },
  {
    id: 'ev-2',
    title: 'Live Office Hours',
    format: 'virtual',
    topic: 'engineering',
    start: '2026-12-20T15:30:00Z',
    durationMin: 60,
    hostId: 'daniel',
    capacity: 40,
    goingCount: 27,
    privateCount: 6,
    listedGuests: ['daniel'],
    price: 'Free',
    access: ['captions'],
    image: '',
    desc: 'Debugging session.',
    runOfShow: [],
    qa: []
  },
  {
    id: 'ev-3',
    title: 'Full Workshop',
    format: 'physical',
    topic: 'craft',
    start: '2026-12-21T09:00:00Z',
    durationMin: 120,
    hostId: 'claire',
    city: 'Tbilisi',
    venue: 'Hall',
    capacity: 10,
    goingCount: 10,
    privateCount: 0,
    listedGuests: [],
    price: '€12',
    access: [],
    image: '',
    desc: 'Craft walk.',
    runOfShow: [],
    qa: []
  },
  {
    id: 'ev-12',
    title: 'Past Post-mortem',
    format: 'virtual',
    topic: 'design',
    start: '2026-12-14T16:00:00Z',
    durationMin: 60,
    hostId: 'maya',
    capacity: 60,
    goingCount: 41,
    privateCount: 12,
    listedGuests: [],
    price: 'Free',
    access: [],
    image: '',
    desc: 'Past session.',
    runOfShow: [],
    qa: []
  }
]

const FIXTURE_RSVPS: Record<string, RsvpRecord> = {
  'ev-1': {
    status: 'going',
    plusOne: 0,
    showCard: true,
    note: '',
    reminder: true
  },
  'ev-2': {
    status: 'going',
    plusOne: 0,
    showCard: false,
    note: '',
    reminder: true
  }
}

describe('Events helper utilities', () => {
  test('timezone conversion matches exact UTC offsets', () => {
    const dt = new Date('2026-12-20T14:00:00Z')
    const utc = getParts(dt, 'UTC')
    const tbilisi = getParts(dt, 'Asia/Tbilisi')
    const ny = getParts(dt, 'America/New_York')
    expect(utc.hour).toBe(14)
    expect(tbilisi.hour).toBe(18)
    expect(ny.hour).toBe(9)
    expect(formatTimeOnly(dt, 'Asia/Tbilisi', '24')).toBe('18:00')
    expect(formatTimeOnly(dt, 'America/New_York', '12')).toBe(
      '9:00 AM'
    )
  })

  test('dateFromLocalInput round-trips back to UTC', () => {
    const parsed = dateFromLocalInput(
      '2026-12-20',
      '18:00',
      'Asia/Tbilisi'
    )
    expect(parsed.toISOString()).toBe('2026-12-20T14:00:00.000Z')
  })

  test('month grid and week start respect weekStart', () => {
    expect(addDaysKey('2026-12-30', 3)).toBe('2027-01-02')
    expect(getWeekStartKey('2026-12-20', 1)).toBe('2026-12-14')
    expect(getWeekStartKey('2026-12-20', 0)).toBe('2026-12-20')

    const cellsMon = getMonthGridCells(2026, 12, 1, '2026-12-20')
    expect(cellsMon.length % 7).toBe(0)
    expect(cellsMon[0]?.key).toBe('2026-11-30')
    expect(cellsMon.find((c) => c.isToday)?.key).toBe('2026-12-20')
  })

  test('countdown and duration formatting cover live, soon, upcoming, past', () => {
    expect(formatDuration(45)).toBe('45m')
    expect(formatDuration(120)).toBe('2h')
    expect(formatDuration(150)).toBe('2h 30m')

    const ev1 = FIXTURE_EVENTS[0]!
    const ev12 = FIXTURE_EVENTS[3]!
    expect(
      formatCountdown(ev1, new Date('2026-12-20T14:30:00Z').getTime())
        .state
    ).toBe('live')
    expect(
      formatCountdown(ev1, new Date(TODAY_REF_ISO).getTime()).state
    ).toBe('soon')
    expect(
      formatCountdown(ev12, new Date(TODAY_REF_ISO).getTime()).state
    ).toBe('past')
  })

  test('filterAndSortEvents filters by format, city, topic, full, past, and search', () => {
    const base = {
      format: 'all' as const,
      topic: 'all',
      city: 'all',
      search: '',
      freeOnly: false,
      hidePast: false,
      hideFull: false
    }
    expect(filterAndSortEvents(FIXTURE_EVENTS, base).length).toBe(
      FIXTURE_EVENTS.length
    )
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        format: 'virtual'
      }).every((e) => e.format === 'virtual')
    ).toBe(true)
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        city: 'Tbilisi'
      }).length
    ).toBe(2)
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        hidePast: true
      }).some((e) => e.id === 'ev-12')
    ).toBe(false)
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        hideFull: true
      }).some((e) => isEventFull(e))
    ).toBe(false)
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        freeOnly: true
      }).every((e) => e.price.toLowerCase().includes('free'))
    ).toBe(true)
    expect(
      filterAndSortEvents(FIXTURE_EVENTS, {
        ...base,
        search: 'fabrika'
      }).map((e) => e.id)
    ).toEqual(['ev-1'])
  })

  test('layoutOverlaps assigns distinct columns to overlapping items', () => {
    const ev1 = FIXTURE_EVENTS[0]!
    const ev2 = FIXTURE_EVENTS[1]!
    const ev3 = FIXTURE_EVENTS[2]!
    const placed = layoutOverlaps([
      { ev: ev1, startMin: 600, endMin: 720 },
      { ev: ev2, startMin: 660, endMin: 780 },
      { ev: ev3, startMin: 900, endMin: 960 }
    ])
    const a = placed.find((p) => p.ev.id === 'ev-1')!
    const b = placed.find((p) => p.ev.id === 'ev-2')!
    const c = placed.find((p) => p.ev.id === 'ev-3')!
    expect(a.cols).toBe(2)
    expect(b.cols).toBe(2)
    expect(a.col).not.toBe(b.col)
    expect(c.cols).toBe(1)
    expect(c.col).toBe(0)
  })

  test('detectConflicts flags overlapping RSVPs', () => {
    const pairs = detectConflicts(
      FIXTURE_EVENTS,
      FIXTURE_RSVPS,
      new Date(TODAY_REF_ISO).getTime()
    )
    expect(pairs.length).toBe(1)
    expect(pairs[0]?.a.id).toBe('ev-1')
    expect(pairs[0]?.b.id).toBe('ev-2')
    expect(pairs[0]?.overlapMin).toBe(30)
  })

  test('buildIcs emits valid escaped calendar content', () => {
    expect(escapeIcs('A, B; C\nD\\E')).toBe('A\\, B\\; C\\nD\\\\E')
    const ics = buildIcs([FIXTURE_EVENTS[0]!])
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('UID:ev-1@tempo.local')
    expect(ics).toContain('DTSTART:20261220T140000Z')
    expect(ics).toContain('DTEND:20261220T160000Z')
    expect(ics).toContain('END:VCALENDAR')
  })

  test('geo projection places all city coordinates inside SVG bounds', () => {
    for (const city of Object.values(CITY_COORDS)) {
      const pt = projectGeoPoint(city.lat, city.lng, 960, 480)
      expect(pt.x).toBeGreaterThanOrEqual(0)
      expect(pt.x).toBeLessThanOrEqual(960)
      expect(pt.y).toBeGreaterThanOrEqual(0)
      expect(pt.y).toBeLessThanOrEqual(480)
    }
  })

  test('zero-CDN QR matrix is deterministic 25x25 with intact finder patterns', () => {
    const code = passCodeFor('ev-1')
    expect(code.startsWith('TMP-EV1-')).toBe(true)
    const m1 = generateQrMatrix(code)
    const m2 = generateQrMatrix(code)
    expect(m1.length).toBe(25)
    expect(m1[0]?.length).toBe(25)
    expect(m1).toEqual(m2)
    expect(m1[0]![0]).toBe(true)
    expect(m1[0]![6]).toBe(true)
    expect(m1[6]![0]).toBe(true)
    expect(m1[3]![3]).toBe(true)
    expect(m1[1]![1]).toBe(false)
    expect(m1[3]![21]).toBe(true)
    expect(m1[21]![3]).toBe(true)
    expect(m1[17]![8]).toBe(true)
    const svg = buildQrSvg(code)
    expect(svg).toContain('<svg')
    expect(svg).toContain("viewBox='0 0 29 29'")
  })

  test('extractSummary snaps to word boundaries', () => {
    const out = extractSummary(
      'One two three four five six seven eight nine ten',
      18
    )
    expect(out.endsWith('…')).toBe(true)
    expect(out.includes('fo…')).toBe(false)
  })
})
