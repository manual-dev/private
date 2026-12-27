import * as eventsData from '../data.ts'
import * as mapBrowser from './browser.ts'
import { WORLD_LANDMASS_PATHS } from './data.ts'
import * as css from './style.css'

export function MapView() {
  return (
    <section
      class={css.stage}
      id='ev-view-map'
      aria-label='Venue map'
      hidden
    >
      <div class={css.mapWrap}>
        <div class={css.mapBar}>
          <div>
            <h2>Gatherings around the world</h2>
            <p id='ev-map-count'>
              {eventsData.CITY_NAMES.length} cities · offline vector map
            </p>
          </div>
          <div class={css.mapCities} id='ev-map-cities'>
            <button
              type='button'
              class={`${css.topicBtn} ${css.active}`}
              data-city='all'
              data-active='true'
              onclick={mapBrowser.selectCity}
            >
              All
            </button>
            {eventsData.CITY_NAMES.map((city) => (
              <button
                type='button'
                class={css.topicBtn}
                data-city={city}
                data-active='false'
                onclick={mapBrowser.selectCity}
              >
                {city}
              </button>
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
                const count = eventsData.SEED_EVENTS.filter(
                  (e) => e.city === city
                ).length
                return (
                  <g
                    class={css.pin}
                    data-map-city={city}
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
        />
      </div>
    </section>
  )
}
