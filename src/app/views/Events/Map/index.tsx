import * as css from './style.css'

const WORLD_LANDMASS_PATHS: string[] = [
  'M 42,68 L 118,52 L 185,48 L 240,68 L 295,112 L 265,148 L 278,166 L 236,192 L 208,225 L 222,254 L 198,274 L 172,248 L 154,208 L 122,188 L 96,158 L 58,136 L 34,98 Z',
  'M 298,26 L 358,20 L 386,42 L 355,74 L 318,72 L 296,48 Z',
  'M 224,274 L 264,264 L 318,288 L 354,324 L 344,368 L 316,408 L 288,452 L 266,464 L 258,426 L 250,378 L 232,334 L 216,302 Z',
  'M 442,126 L 462,92 L 498,68 L 538,58 L 568,78 L 558,108 L 542,126 L 520,136 L 498,142 L 478,136 L 456,144 L 444,138 Z',
  'M 452,96 L 468,90 L 474,108 L 462,118 L 448,112 Z',
  'M 442,158 L 492,150 L 544,162 L 582,192 L 604,228 L 584,282 L 564,334 L 546,386 L 518,402 L 496,358 L 484,296 L 458,268 L 434,232 L 428,192 Z',
  'M 556,64 L 634,54 L 728,50 L 828,62 L 882,88 L 856,126 L 832,148 L 818,186 L 788,214 L 758,236 L 728,248 L 702,216 L 682,256 L 656,248 L 638,212 L 604,198 L 578,176 L 564,148 L 544,126 Z',
  'M 838,142 L 856,136 L 862,156 L 848,172 L 834,164 Z',
  'M 762,276 L 806,274 L 828,288 L 784,294 Z',
  'M 776,328 L 834,316 L 878,342 L 884,386 L 846,416 L 798,408 L 768,382 L 764,352 Z',
  'M 906,406 L 918,412 L 908,438 L 896,432 Z'
]

const DEFAULT_YEAR = 2026
const DEFAULT_MONTH = 12

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'Tbilisi': { lat: 41.7097, lng: 44.8037 },
  'London': { lat: 51.5228, lng: -0.1045 },
  'New York': { lat: 40.7033, lng: -73.9881 },
  'Berlin': { lat: 52.5015, lng: 13.4184 },
  'Lisbon': { lat: 38.7161, lng: -9.1489 },
  'Tokyo': { lat: 35.6938, lng: 139.7034 }
}

const CITY_NAMES = Object.keys(CITY_COORDS)

interface MapEvent {
  id: string
  title: string
  format: 'virtual' | 'physical' | 'hybrid'
  start: string
  city?: string
  venue?: string
  lat: number | null
  lng: number | null
}

interface MapQuery {
  format: string
  city: string
  topic: string
  saved: boolean
  free: boolean
  showPast: boolean
  openOnly: boolean
  weekStart: 0 | 1
  hourFmt: '12' | '24'
  year: number
  month: number
  tz: string
  day: string
}

const DEFAULT_QUERY: MapQuery = {
  format: 'all',
  city: 'all',
  topic: 'all',
  saved: false,
  free: false,
  showPast: false,
  openOnly: false,
  weekStart: 1,
  hourFmt: '24',
  year: DEFAULT_YEAR,
  month: DEFAULT_MONTH,
  tz: 'UTC',
  day: ''
}

function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0')
}

function eventDetailHref(id: string): string {
  return `/events/${encodeURIComponent(id)}`
}

function buildEventsHref(
  query: MapQuery,
  overrides: Partial<MapQuery> = {},
  basePath = '/events/map'
): string {
  const next = { ...query, ...overrides }
  const sp = new URLSearchParams()
  if (next.format && next.format !== 'all') {
    sp.set('format', next.format)
  }
  if (next.city && next.city !== 'all') {
    sp.set('city', next.city)
  }
  if (next.topic && next.topic !== 'all') {
    sp.set('topic', next.topic)
  }
  if (next.saved) {
    sp.set('saved', '1')
  }
  if (next.free) {
    sp.set('free', '1')
  }
  if (next.showPast) {
    sp.set('past', '1')
  }
  if (next.openOnly) {
    sp.set('open', '1')
  }
  if (next.weekStart === 0) {
    sp.set('weekStart', '0')
  }
  if (next.hourFmt === '12') {
    sp.set('hourFmt', '12')
  }
  if (next.year !== DEFAULT_YEAR) {
    sp.set('year', String(next.year))
  }
  if (next.month !== DEFAULT_MONTH) {
    sp.set('month', String(next.month))
  }
  if (next.tz && next.tz !== 'UTC') {
    sp.set('tz', next.tz)
  }
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

function projectGeoPoint(
  lat: number,
  lng: number,
  width = 960,
  height = 480
) {
  const clampedLng = Math.max(-180, Math.min(180, lng))
  const clampedLat = Math.max(-55, Math.min(75, lat))
  return {
    x: Math.round(((clampedLng + 180) / 360) * width * 10) / 10,
    y: Math.round(((75 - clampedLat) / 130) * height * 10) / 10
  }
}

function formatShortDate(date: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: tz
  }).format(date)
}

function formatTimeOnly(
  date: Date,
  tz: string,
  hourFmt: '12' | '24'
): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: hourFmt === '12' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: hourFmt === '12'
    }).format(date)
  } catch {
    return `${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}`
  }
}

export function MapView({
  events = [],
  query = DEFAULT_QUERY,
  visible = false
}: {
  events?: MapEvent[]
  query?: MapQuery
  visible?: boolean
}) {
  const geoEvents = events.filter(
    (e) => e.city && e.lat != null && e.lng != null
  )

  return (
    <section
      class={css.stage}
      id='ev-view-map'
      aria-label='Venue map'
      hidden={!visible}
    >
      <div class={css.mapWrap}>
        <div class={css.mapBar}>
          <div>
            <h2>Gatherings around the world</h2>
            <p id='ev-map-count'>
              {geoEvents.length} in-person / hybrid gatherings across{' '}
              {CITY_NAMES.length} cities · offline vector map
            </p>
          </div>
          <div
            class={css.mapCities}
            id='ev-map-cities'
          >
            <a
              href={buildEventsHref(
                query,
                { city: 'all' },
                '/events/map'
              )}
              class={css.topicBtn}
              data-city='all'
              data-active={query.city === 'all' ? 'true' : 'false'}
            >
              All
            </a>
            {CITY_NAMES.map((city) => (
              <a
                key={city}
                href={buildEventsHref(query, { city }, '/events/map')}
                class={css.topicBtn}
                data-city={city}
                data-active={query.city === city ? 'true' : 'false'}
              >
                {city}
              </a>
            ))}
          </div>
        </div>

        <div class={css.mapFrame}>
          <svg
            id='ev-world-svg'
            class={css.worldSvg}
            viewBox='0 0 960 480'
            role='img'
            aria-label='Interactive venue world map'
          >
            <g class={css.mapGraticule}>
              {[80, 160, 240, 320, 400].map((y) => (
                <line
                  x1='0'
                  y1={y}
                  x2='960'
                  y2={y}
                />
              ))}
              {[160, 320, 480, 640, 800].map((x) => (
                <line
                  x1={x}
                  y1='0'
                  x2={x}
                  y2='480'
                />
              ))}
            </g>
            <g class={css.mapLand}>
              {WORLD_LANDMASS_PATHS.map((d) => (
                <path d={d} />
              ))}
            </g>
            <g id='ev-map-pins'>
              {CITY_NAMES.map((city) => {
                const info = CITY_COORDS[city]!
                const pt = projectGeoPoint(
                  info.lat,
                  info.lng,
                  960,
                  480
                )
                const count = geoEvents.filter(
                  (e) => e.city === city
                ).length
                const dimmed =
                  query.city !== 'all' && query.city !== city
                const selected = query.city === city
                const href = buildEventsHref(
                  query,
                  { city: selected ? 'all' : city },
                  '/events/map'
                )
                return (
                  <a
                    key={city}
                    href={href}
                  >
                    <g
                      class={css.pin}
                      data-map-city={city}
                      data-dimmed={dimmed ? 'true' : 'false'}
                      data-selected={selected ? 'true' : 'false'}
                      transform={`translate(${pt.x}, ${pt.y})`}
                    >
                      <circle
                        class={css.pinHalo}
                        r='14'
                      />
                      <circle
                        class={css.pinDot}
                        r='6'
                      />
                      <text
                        class={css.pinLabel}
                        y='-12'
                        text-anchor='middle'
                      >
                        {city} ({count})
                      </text>
                    </g>
                  </a>
                )
              })}
            </g>
          </svg>
        </div>

        <div
          class={css.venueStrip}
          id='ev-venue-strip'
        >
          {visible
            ? geoEvents.map((ev) => {
                const dt = new Date(ev.start)
                return (
                  <a
                    key={ev.id}
                    href={eventDetailHref(ev.id)}
                    class={css.venueCard}
                    data-select-event={ev.id}
                  >
                    <div class={css.rowEyebrow}>
                      <span
                        class={css.fmtDot}
                        data-format={ev.format}
                      />
                      <span>{ev.city ?? ''}</span>
                      <span aria-hidden='true'>·</span>
                      <span>{formatShortDate(dt, query.tz)}</span>
                    </div>
                    <strong>{ev.title}</strong>
                    <small>
                      {ev.venue ?? ''} ·{' '}
                      {formatTimeOnly(dt, query.tz, query.hourFmt)}
                    </small>
                  </a>
                )
              })
            : null}
        </div>
      </div>
    </section>
  )
}
