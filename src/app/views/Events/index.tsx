import { Window } from '../Window/index.tsx'

export const route = '/events'

const TIMEZONES = [
  { id: 'local', label: 'Local' },
  { id: 'Asia/Tbilisi', label: 'Tbilisi · GMT+4' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'London' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'Asia/Tokyo', label: 'Tokyo' }
] as const

const CITIES = [
  { id: 'all', label: 'All cities' },
  { id: 'Tbilisi', label: 'Tbilisi' },
  { id: 'London', label: 'London' },
  { id: 'New York', label: 'New York' },
  { id: 'Berlin', label: 'Berlin' },
  { id: 'Lisbon', label: 'Lisbon' },
  { id: 'Tokyo', label: 'Tokyo' }
] as const

const TOPICS = [
  'design',
  'engineering',
  'typography',
  'craft',
  'community',
  'audio',
  'architecture'
] as const

const NINA_AVATAR =
  'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'

export function EventsView() {
  return (
    <Window>
      <div
        class='events'
        id='events'
        data-view='month'
        data-zen='false'
      >
        <section
          class='main-stage'
          aria-label='Events calendar stage'
        >
          <header class='stage-bar'>
            <div class='sb-left'>
              <div
                class='view-tabs'
                id='ev-view-tabs'
                role='tablist'
                aria-label='Calendar view'
              >
                <span
                  class='tab-glider'
                  id='ev-view-glider'
                  aria-hidden='true'
                />
                <button
                  type='button'
                  class='vt-btn'
                  data-set-view='month'
                  data-active='true'
                >
                  Month
                </button>
                <button
                  type='button'
                  class='vt-btn'
                  data-set-view='week'
                >
                  Week
                </button>
                <button
                  type='button'
                  class='vt-btn'
                  data-set-view='agenda'
                >
                  Agenda
                </button>
                <button
                  type='button'
                  class='vt-btn'
                  data-set-view='map'
                >
                  Map
                </button>
              </div>

              <div
                class='date-nav'
                id='ev-date-nav'
              >
                <button
                  type='button'
                  class='dn-step'
                  id='ev-nav-prev'
                  aria-label='Previous period'
                >
                  <svg
                    width='14'
                    height='14'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='2'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='m15 18-6-6 6-6' />
                  </svg>
                </button>
                <button
                  type='button'
                  class='dn-today'
                  data-action='go-today'
                  title='Jump to today (G)'
                >
                  Today
                </button>
                <button
                  type='button'
                  class='dn-step'
                  id='ev-nav-next'
                  aria-label='Next period'
                >
                  <svg
                    width='14'
                    height='14'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='2'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='m9 18 6-6-6-6' />
                  </svg>
                </button>
                <h2
                  class='dn-label'
                  id='ev-period-label'
                >
                  December 2026
                </h2>
              </div>
            </div>

            <div class='sb-right'>
              <div
                class='format-seg'
                id='ev-format-seg'
                role='group'
                aria-label='Event format'
              >
                <button
                  type='button'
                  class='fs-btn'
                  data-set-format='all'
                  data-active='true'
                >
                  All
                </button>
                <button
                  type='button'
                  class='fs-btn'
                  data-set-format='virtual'
                >
                  <i
                    class='fmt-dot is-virtual'
                    aria-hidden='true'
                  />
                  <span>Virtual</span>
                </button>
                <button
                  type='button'
                  class='fs-btn'
                  data-set-format='physical'
                >
                  <i
                    class='fmt-dot is-physical'
                    aria-hidden='true'
                  />
                  <span>In-person</span>
                </button>
                <button
                  type='button'
                  class='fs-btn'
                  data-set-format='hybrid'
                >
                  <i
                    class='fmt-dot is-hybrid'
                    aria-hidden='true'
                  />
                  <span>Hybrid</span>
                </button>
              </div>

              <label
                class='tz-select-wrap'
                title='Display timezone'
              >
                <svg
                  width='13'
                  height='13'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <circle
                    cx='12'
                    cy='12'
                    r='9.5'
                  />
                  <path d='M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19' />
                </svg>
                <select
                  id='ev-tz-select'
                  aria-label='Timezone'
                >
                  {TIMEZONES.map((z) => (
                    <option value={z.id}>{z.label}</option>
                  ))}
                </select>
              </label>

              <button
                type='button'
                class='host-btn'
                data-action='new-event'
                title='Host event (N)'
                aria-label='Host event'
              >
                <svg
                  width='13'
                  height='13'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='2.3'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M12 5v14M5 12h14' />
                </svg>
                <span class='host-label'>Host</span>
              </button>

              <button
                type='button'
                class='sb-icon zen-desktop'
                id='ev-zen-btn'
                aria-pressed='false'
                title='Expand canvas (F)'
                aria-label='Expand calendar canvas'
              >
                <svg
                  class='ic-expand'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M15 3v18' />
                </svg>
                <svg
                  class='ic-collapse'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M15 3v18M10 9l-3 3 3 3' />
                </svg>
              </button>

              <button
                type='button'
                class='sb-icon mobile-ctx-btn'
                data-action='open-ctx'
                aria-label='Event details'
              >
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M4 6h16M4 12h10M4 18h14' />
                </svg>
              </button>
            </div>
          </header>

          <div
            class='filter-ribbon'
            id='ev-filter-ribbon'
            hidden
          >
            <span class='fr-text'>
              Filtered by <strong id='ev-filter-ribbon-label' />
            </span>
            <button
              type='button'
              id='ev-clear-filters-btn'
            >
              Clear filters
            </button>
          </div>

          <div
            class='stage-view'
            id='ev-view-month'
          >
            <div
              class='month-weekdays'
              id='ev-month-weekdays'
              aria-hidden='true'
            />
            <div
              class='month-grid'
              id='ev-month-grid'
              role='grid'
              aria-label='Monthly calendar'
            />
            <footer class='cal-legend'>
              <span class='leg-item'>
                <i class='fmt-dot is-virtual' />
                Virtual
              </span>
              <span class='leg-item'>
                <i class='fmt-dot is-physical' />
                In-person
              </span>
              <span class='leg-item'>
                <i class='fmt-dot is-hybrid' />
                Hybrid
              </span>
              <span class='leg-spacer' />
              <span
                class='leg-hint'
                id='ev-month-stat-line'
              >
                Hover any day to schedule
              </span>
            </footer>
          </div>

          <div
            class='stage-view'
            id='ev-view-week'
            hidden
          >
            <div
              class='week-head-row'
              id='ev-week-head-row'
            />
            <div
              class='stage-scroll week-scroll'
              id='ev-week-scroll'
            >
              <div
                class='week-grid-wrap'
                id='ev-week-grid-wrap'
              >
                <div
                  class='week-hours-col'
                  id='ev-week-hours-col'
                />
                <div
                  class='week-days-cols'
                  id='ev-week-days-cols'
                />
                <div
                  class='week-now-line'
                  id='ev-week-now-line'
                  hidden
                >
                  <span
                    class='now-dot'
                    aria-hidden='true'
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            class='stage-view'
            id='ev-view-agenda'
            hidden
          >
            <div
              class='stage-scroll'
              id='ev-agenda-scroll'
            >
              <div class='agenda-column'>
                <section
                  class='next-hero'
                  id='ev-next-hero'
                />
                <div
                  class='agenda-groups'
                  id='ev-agenda-groups'
                />
                <p
                  class='agenda-empty'
                  id='ev-agenda-empty'
                  hidden
                >
                  No events match your current filters.
                </p>
              </div>
            </div>
          </div>

          <div
            class='stage-view'
            id='ev-view-map'
            hidden
          >
            <div class='map-toolbar'>
              <div
                class='city-chips'
                id='ev-city-chips'
              >
                {CITIES.map((c) => (
                  <button
                    type='button'
                    class='city-chip'
                    data-city={c.id}
                    data-active={c.id === 'all' ? 'true' : undefined}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <span
                class='map-count'
                id='ev-map-count'
              >
                7 venues
              </span>
            </div>
            <div class='world-map-stage'>
              <div
                id='ev-world-map'
                class='leaflet-host'
                aria-label='Interactive venue map'
              />
              <div
                class='map-fallback'
                id='ev-world-map-fallback'
                hidden
              >
                <strong>Interactive map loading…</strong>
                <span>
                  Venues stay clickable in the Agenda and Inspector even
                  offline.
                </span>
              </div>
            </div>
          </div>
        </section>

        <aside
          class='context-pane'
          id='ev-context-pane'
          aria-label='Event inspector and schedule'
        >
          <header class='ctx-head'>
            <div
              class='ctx-tabs'
              role='tablist'
            >
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='event'
                data-active='true'
              >
                Event
              </button>
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='going'
              >
                Going{' '}
                <span
                  class='tab-badge'
                  id='ev-going-count-badge'
                >
                  2
                </span>
              </button>
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='filters'
              >
                Filters
              </button>
            </div>
            <button
              type='button'
              class='close-ctx-btn'
              id='ev-close-ctx-btn'
              aria-label='Close panel'
            >
              ×
            </button>
          </header>

          <div
            class='ctx-scroll'
            id='ev-ctx-scroll'
          >
            <div
              class='ctx-subview'
              id='ev-ctx-panel-event'
            />

            <div
              class='ctx-subview'
              id='ev-ctx-panel-going'
              hidden
            >
              <div
                class='conflict-banner'
                id='ev-conflict-banner'
                hidden
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='2'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z' />
                  <path d='M12 9v4M12 17h.01' />
                </svg>
                <div id='ev-conflict-text' />
              </div>

              <div class='going-actions-bar'>
                <span class='ctx-label'>Your schedule</span>
                <button
                  type='button'
                  class='mini-pill-btn'
                  id='ev-export-all-ics'
                >
                  Export all .ics
                </button>
              </div>

              <div id='ev-going-sections' />
            </div>

            <div
              class='ctx-subview'
              id='ev-ctx-panel-filters'
              hidden
            >
              <div class='ctx-search'>
                <svg
                  width='13'
                  height='13'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.9'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <circle
                    cx='11'
                    cy='11'
                    r='7.5'
                  />
                  <path d='m20.5 20.5-4.1-4.1' />
                </svg>
                <input
                  id='ev-search-input'
                  type='search'
                  placeholder='Search title, city, host…'
                  aria-label='Search events'
                />
              </div>

              <section class='ctx-section'>
                <span class='ctx-label'>Topics</span>
                <div class='tag-cloud'>
                  {TOPICS.map((t) => (
                    <button
                      type='button'
                      class='tag-chip'
                      data-filter-topic={t}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              </section>

              <section class='ctx-section'>
                <span class='ctx-label'>Quick toggles</span>
                <label class='pref-row'>
                  <span>Free events only</span>
                  <input
                    type='checkbox'
                    id='ev-flt-free'
                  />
                </label>
                <label class='pref-row'>
                  <span>Hide past events</span>
                  <input
                    type='checkbox'
                    id='ev-flt-hide-past'
                  />
                </label>
                <label class='pref-row'>
                  <span>Hide full / waitlist events</span>
                  <input
                    type='checkbox'
                    id='ev-flt-hide-full'
                  />
                </label>
              </section>

              <section class='ctx-section'>
                <span class='ctx-label'>Calendar preferences</span>
                <div class='seg-pair'>
                  <button
                    type='button'
                    class='sp-btn'
                    data-week-start='1'
                    data-active='true'
                  >
                    Mon first
                  </button>
                  <button
                    type='button'
                    class='sp-btn'
                    data-week-start='0'
                  >
                    Sun first
                  </button>
                </div>
                <div class='seg-pair'>
                  <button
                    type='button'
                    class='sp-btn'
                    data-hour-fmt='24'
                    data-active='true'
                  >
                    24-hour
                  </button>
                  <button
                    type='button'
                    class='sp-btn'
                    data-hour-fmt='12'
                  >
                    12-hour
                  </button>
                </div>
              </section>

              <section class='ctx-section'>
                <span class='ctx-label'>Attendee privacy</span>
                <label class='pref-row'>
                  <span>Show card in attendee lists</span>
                  <input
                    type='checkbox'
                    id='ev-pref-show-card'
                    checked
                  />
                </label>
                <label class='pref-row'>
                  <span>Include city in card</span>
                  <input
                    type='checkbox'
                    id='ev-pref-show-city'
                  />
                </label>
                <label class='pref-row'>
                  <span>Anonymous Q&amp;A by default</span>
                  <input
                    type='checkbox'
                    id='ev-pref-anon-qa'
                  />
                </label>
              </section>

              <button
                type='button'
                class='reset-btn'
                id='ev-reset-filters-btn'
              >
                Reset all filters
              </button>
            </div>
          </div>
        </aside>

        <div
          class='member-card-pop'
          id='ev-member-card-pop'
          hidden
          role='dialog'
          aria-label='Member card'
        />

        <div
          class='modal-backdrop'
          id='ev-event-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-ne-heading'
        >
          <form
            class='nd-box'
            id='ev-event-form'
          >
            <div class='nd-head'>
              <h3 id='ev-ne-heading'>Host a new event</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-event-modal'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <input
                id='ev-ne-title'
                type='text'
                placeholder='Event title…'
                required
              />

              <div
                class='nd-format-pick'
                role='radiogroup'
                aria-label='Format'
              >
                <button
                  type='button'
                  class='nfp-btn'
                  data-ne-format='virtual'
                  data-active='true'
                >
                  Virtual
                </button>
                <button
                  type='button'
                  class='nfp-btn'
                  data-ne-format='physical'
                >
                  In-person
                </button>
                <button
                  type='button'
                  class='nfp-btn'
                  data-ne-format='hybrid'
                >
                  Hybrid
                </button>
              </div>

              <div class='nd-grid-3'>
                <label class='field-lbl'>
                  <span>Date</span>
                  <input
                    id='ev-ne-date'
                    type='date'
                    required
                  />
                </label>
                <label class='field-lbl'>
                  <span>Start time</span>
                  <input
                    id='ev-ne-time'
                    type='time'
                    required
                  />
                </label>
                <label class='field-lbl'>
                  <span>Duration</span>
                  <select id='ev-ne-duration'>
                    <option value='45'>45 min</option>
                    <option
                      value='60'
                      selected
                    >
                      1 hour
                    </option>
                    <option value='90'>1.5 hours</option>
                    <option value='120'>2 hours</option>
                    <option value='180'>3 hours</option>
                  </select>
                </label>
              </div>

              <div
                class='nd-grid-2'
                id='ev-ne-virtual-fields'
              >
                <label class='field-lbl'>
                  <span>Room platform</span>
                  <select id='ev-ne-platform'>
                    <option value='Tempo Live Room'>Tempo Live Room</option>
                    <option value='Tempo Audio Room'>Tempo Audio Room</option>
                    <option value='Jitsi Meet'>Jitsi Meet</option>
                    <option value='Custom stream URL'>Custom stream URL</option>
                  </select>
                </label>
                <label class='field-lbl'>
                  <span>Join link</span>
                  <input
                    id='ev-ne-stream-url'
                    type='url'
                    placeholder='https://meet.tempo.local/room'
                  />
                </label>
              </div>

              <div
                class='nd-grid-2'
                id='ev-ne-physical-fields'
                hidden
              >
                <label class='field-lbl'>
                  <span>City</span>
                  <select id='ev-ne-city'>
                    <option value='Tbilisi'>Tbilisi</option>
                    <option value='London'>London</option>
                    <option value='New York'>New York</option>
                    <option value='Berlin'>Berlin</option>
                    <option value='Lisbon'>Lisbon</option>
                    <option value='Tokyo'>Tokyo</option>
                  </select>
                </label>
                <label class='field-lbl'>
                  <span>Venue &amp; street</span>
                  <input
                    id='ev-ne-venue'
                    type='text'
                    placeholder='Fabrika · E. Ninoshvili St 8'
                  />
                </label>
              </div>

              <div class='nd-grid-3'>
                <label class='field-lbl'>
                  <span>Topic</span>
                  <select id='ev-ne-topic'>
                    {TOPICS.map((t) => (
                      <option value={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label class='field-lbl'>
                  <span>Capacity</span>
                  <input
                    id='ev-ne-capacity'
                    type='number'
                    min='0'
                    max='500'
                    placeholder='0 = unlimited'
                  />
                </label>
                <label class='field-lbl'>
                  <span>Price</span>
                  <input
                    id='ev-ne-price'
                    type='text'
                    placeholder='Free'
                  />
                </label>
              </div>

              <div class='acc-checks'>
                <label>
                  <input
                    type='checkbox'
                    value='step-free'
                  />
                  Step-free access
                </label>
                <label>
                  <input
                    type='checkbox'
                    value='captions'
                    checked
                  />
                  Live captions
                </label>
                <label>
                  <input
                    type='checkbox'
                    value='quiet-corner'
                  />
                  Quiet corner
                </label>
                <label>
                  <input
                    type='checkbox'
                    value='child-friendly'
                  />
                  Child-friendly
                </label>
              </div>

              <textarea
                id='ev-ne-desc'
                rows={3}
                placeholder='What should attendees expect or bring?'
                required
              />
            </div>
            <div class='nd-foot'>
              <span
                class='nd-tz-note'
                id='ev-ne-tz-note'
              >
                Saved in active timezone
              </span>
              <div class='nd-foot-btns'>
                <button
                  type='button'
                  class='nd-cancel'
                  data-action='close-event-modal'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  class='nd-submit'
                >
                  Publish event
                </button>
              </div>
            </div>
          </form>
        </div>

        <div
          class='modal-backdrop'
          id='ev-pass-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-pass-heading'
        >
          <div class='ticket-box'>
            <div class='ticket-top'>
              <div>
                <span
                  class='ticket-kicker'
                  id='ev-pass-format'
                >
                  IN-PERSON PASS
                </span>
                <h3 id='ev-pass-heading'>Event title</h3>
              </div>
              <button
                type='button'
                class='nd-close'
                data-action='close-pass'
                aria-label='Close pass'
              >
                ×
              </button>
            </div>
            <div
              class='ticket-perf'
              aria-hidden='true'
            />
            <div class='ticket-body'>
              <div
                class='qr-shell'
                id='ev-qr-shell'
              />
              <div
                class='ticket-meta'
                id='ev-pass-meta'
              />
              <div class='ticket-code-row'>
                <code id='ev-pass-code'>TMP-0000</code>
                <button
                  type='button'
                  class='mini-pill-btn'
                  id='ev-copy-pass-code'
                >
                  Copy code
                </button>
              </div>
              <p class='ticket-tip'>
                Tip: raise screen brightness before scanning at check-in.
              </p>
            </div>
            <div class='ticket-foot'>
              <button
                type='button'
                class='nd-cancel'
                id='ev-download-pass-png'
              >
                Save QR PNG
              </button>
              <button
                type='button'
                class='nd-submit'
                data-action='close-pass'
              >
                Done
              </button>
            </div>
          </div>
        </div>

        <div
          class='modal-backdrop'
          id='ev-room-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-room-heading'
        >
          <div class='room-box'>
            <div class='nd-head'>
              <h3 id='ev-room-heading'>Pre-join greenroom</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-room'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='room-body'>
              <div
                class='room-stage'
                id='ev-room-stage'
              >
                <img
                  src={NINA_AVATAR}
                  alt=''
                  class='room-avatar'
                />
                <span
                  class='room-state-pill'
                  id='ev-room-state-pill'
                >
                  Mic off · Camera off
                </span>
              </div>
              <div class='room-controls'>
                <button
                  type='button'
                  class='rc-btn'
                  id='ev-room-mic-btn'
                  aria-pressed='false'
                >
                  Mic: Off
                </button>
                <button
                  type='button'
                  class='rc-btn'
                  id='ev-room-cam-btn'
                  aria-pressed='false'
                >
                  Cam: Off
                </button>
                <button
                  type='button'
                  class='rc-btn'
                  id='ev-room-audio-only'
                  aria-pressed='false'
                >
                  Audio-only
                </button>
                <button
                  type='button'
                  class='rc-btn'
                  id='ev-room-captions-btn'
                  aria-pressed='true'
                >
                  Captions: On
                </button>
              </div>
              <p class='room-note'>
                You always enter muted with video off. No recording starts
                without a clear banner.
              </p>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                id='ev-room-copy-link'
              >
                Copy link
              </button>
              <button
                type='button'
                class='nd-submit'
                id='ev-room-enter-btn'
              >
                Join quietly
              </button>
            </div>
          </div>
        </div>

        <div
          class='lightbox'
          id='ev-lightbox'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Image preview'
        >
          <button
            type='button'
            class='lb-close'
            id='ev-lb-close'
            aria-label='Close preview'
          >
            ×
          </button>
          <figure class='lb-fig'>
            <img
              id='ev-lb-img'
              src=''
              alt=''
            />
            <figcaption id='ev-lb-cap' />
          </figure>
        </div>

        <div
          class='drawer-scrim'
          id='ev-drawer-scrim'
          hidden
        />

        <div
          class='palette-backdrop'
          id='ev-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Command palette'
        >
          <div class='palette-box'>
            <div class='pal-input-row'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.85'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <circle
                  cx='11'
                  cy='11'
                  r='7.5'
                />
                <path d='m20.5 20.5-4.1-4.1' />
              </svg>
              <input
                id='ev-palette-input'
                type='text'
                placeholder='Jump to event, view, timezone, or theme…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='pal-list'
              id='ev-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export default EventsView
