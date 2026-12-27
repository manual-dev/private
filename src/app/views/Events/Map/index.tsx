import * as eventsData from '../data.ts'
import * as detailCss from '../Detail/style.css'
import { buildEventsHref, eventDetailHref } from '../query.ts'
import * as mapBrowser from './browser.ts'
import { WORLD_LANDMASS_PATHS } from './data.ts'
import * as css from './style.css'

import type { TempoEvent } from '../data.ts'
import type { EventsQueryState } from '../query.ts'

const DEFAULT_QUERY: EventsQueryState = {
  format: 'all',
  city: 'all',
  topic: 'all',
  saved: false
}

export function MapView({
  events = eventsData.SEED_EVENTS,
  query = DEFAULT_QUERY,
  visible = false
}: {
  events?: TempoEvent[]
  query?: EventsQueryState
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
              {eventsData.CITY_NAMES.length} cities · offline vector map
            </p>
          </div>
          <div class={css.mapCities} id='ev-map-cities'>
            <a
              href={buildEventsHref(query, { city: 'all' }, '/events/map')}
              class={css.topicBtn}
              data-city='all'
              data-active={query.city === 'all' ? 'true' : 'false'}
            >
              All
            </a>
            {eventsData.CITY_NAMES.map((city) => (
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
                <line x1='0' y1={y} x2='960' y2={y} />
              ))}
              {[160, 320, 480, 640, 800].map((x) => (
                <line x1={x} y1='0' x2={x} y2='480' />
              ))}
            </g>
            <g class={css.mapLand}>
              {WORLD_LANDMASS_PATHS.map((d) => (
                <path d={d} />
              ))}
            </g>
            <g id='ev-map-pins' onclick={mapBrowser.handleClick}>
              {eventsData.CITY_NAMES.map((city) => {
                const info = eventsData.CITY_COORDS[city]!
                const pt = eventsData.projectGeoPoint(
                  info.lat,
                  info.lng,
                  960,
                  480
                )
                const count = geoEvents.filter((e) => e.city === city).length
                const dimmed = query.city !== 'all' && query.city !== city
                const selected = query.city === city
                return (
                  <g
                    key={city}
                    class={css.pin}
                    data-map-city={city}
                    data-dimmed={dimmed ? 'true' : 'false'}
                    data-selected={selected ? 'true' : 'false'}
                    transform={`translate(${pt.x}, ${pt.y})`}
                  >
                    <circle class={css.pinHalo} r='14' />
                    <circle class={css.pinDot} r='6' />
                    <text
                      class={css.pinLabel}
                      y='-12'
                      text-anchor='middle'
                    >
                      {city} ({count})
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
        </div>

        <div
          class={css.venueStrip}
          id='ev-venue-strip'
          onclick={mapBrowser.handleClick}
        >
          {visible
            ? geoEvents.map((ev) => {
                const dt = new Date(ev.start)
                return (
                  <a
                    key={ev.id}
                    href={eventDetailHref(ev.id)}
                    class={detailCss.venueCard}
                    data-select-event={ev.id}
                  >
                    <div class={css.rowEyebrow}>
                      <span class={css.fmtDot} data-format={ev.format} />
                      <span>{ev.city ?? ''}</span>
                      <span aria-hidden='true'>·</span>
                      <span>{eventsData.formatShortDate(dt, 'UTC')}</span>
                    </div>
                    <strong>{ev.title}</strong>
                    <small>
                      {ev.venue ?? ''} ·{' '}
                      {eventsData.formatTimeOnly(dt, 'UTC', '24')}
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
