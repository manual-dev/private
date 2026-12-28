import { Form, Icon } from '#ui'
import { createEvent } from '../api.ts'
import { ACCESS_META, CITY_NAMES, FORMAT_META, TOPICS } from '../meta.ts'
import { listEvents } from '../queries.ts'
import * as overlaysBrowser from './browser.ts'
import * as css from './style.css'

const SPRITE_ICONS = [
  'qr-code',
  'ticket',
  'calendar-plus',
  'arrow-up',
  'pencil-simple',
  'trash',
  'info',
  'wheelchair',
  'video-camera',
  'video-camera-slash',
  'microphone',
  'microphone-slash',
  'closed-captioning',
  'speaker-high',
  'copy',
  'bookmark-simple',
  'download-simple',
  'warning-circle',
  'corners-out',
  'plus',
  'check',
  'clock',
  'map-pin',
  'globe'
] as const

export async function Overlays() {
  const events = await listEvents()

  return (
    <>
      <div
        class={css.modalScrim}
        id='ev-event-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <Form
          action={createEvent}
          class={css.modal}
          id='ev-event-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-modal-title'
          onsubmit={overlaysBrowser.closeEventModalAfterSubmit}
        >
          <header class={css.modalHead}>
            <h2 id='ev-modal-title'>Host an event</h2>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-modal='ev-event-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <input type='hidden' name='format' id='ev-ne-format-input' value='virtual' />
            <label class={css.field}>
              <span>Title</span>
              <input
                id='ev-ne-title'
                name='title'
                type='text'
                required
                maxLength={120}
                placeholder='Quiet CSS Workshop'
              />
            </label>

            <div class={css.field}>
              <span>Format</span>
              <div
                class={css.formatSwitch}
                role='radiogroup'
                aria-label='Event format'
              >
                {(['virtual', 'physical', 'hybrid'] as const).map((fmt) => (
                  <button
                    type='button'
                    class={css.formatOpt}
                    data-ne-format={fmt}
                    data-active={fmt === 'virtual' ? 'true' : 'false'}
                    onclick={overlaysBrowser.selectNewEventFormat}
                  >
                    <Icon name={FORMAT_META[fmt].icon} size={14} />
                    <span>{FORMAT_META[fmt].label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div class={css.formGrid}>
              <label class={css.field}>
                <span>Date</span>
                <input id='ev-ne-date' name='date' type='date' required />
              </label>
              <label class={css.field}>
                <span>Start time</span>
                <input id='ev-ne-time' name='time' type='time' required />
              </label>
              <label class={css.field}>
                <span>Duration</span>
                <select id='ev-ne-duration' name='durationMin'>
                  <option value='45'>45 min</option>
                  <option value='60'>1 hour</option>
                  <option value='90' selected>
                    90 min
                  </option>
                  <option value='120'>2 hours</option>
                  <option value='150'>2h 30m</option>
                </select>
              </label>
            </div>
            <p class={css.fieldHint} id='ev-ne-tz-note'>
              Times interpreted in your active timezone.
            </p>

            <div
              class={css.formGrid}
              data-cols='2'
              id='ev-ne-virtual-fields'
            >
              <label class={css.field}>
                <span>Room platform</span>
                <select id='ev-ne-platform' name='platform'>
                  <option>Tempo Live Room</option>
                  <option>Tempo Audio Room</option>
                  <option>Jitsi Meet</option>
                  <option>External link</option>
                </select>
              </label>
              <label class={css.field}>
                <span>Stream URL</span>
                <input
                  id='ev-ne-stream'
                  name='streamUrl'
                  type='url'
                  placeholder='https://meet.tempo.local/room'
                />
              </label>
            </div>

            <div
              class={css.formGrid}
              data-cols='2'
              id='ev-ne-physical-fields'
              hidden
            >
              <label class={css.field}>
                <span>City</span>
                <select id='ev-ne-city' name='city'>
                  {CITY_NAMES.map((city) => (
                    <option value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Venue name</span>
                <input
                  id='ev-ne-venue'
                  name='venue'
                  type='text'
                  placeholder='Reading Loft'
                />
              </label>
            </div>

            <div class={css.formGrid}>
              <label class={css.field}>
                <span>Topic</span>
                <select id='ev-ne-topic' name='topic'>
                  {TOPICS.map((topic) => (
                    <option value={topic}>{topic}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Capacity (0 = open)</span>
                <input
                  id='ev-ne-capacity'
                  name='capacity'
                  type='number'
                  min='0'
                  max='2000'
                  value='40'
                />
              </label>
              <label class={css.field}>
                <span>Admission</span>
                <input
                  id='ev-ne-price'
                  name='price'
                  type='text'
                  value='Free'
                  maxLength={40}
                />
              </label>
            </div>

            <div class={css.field}>
              <span>Accessibility</span>
              <div class={css.checkGrid}>
                {Object.entries(ACCESS_META).map(([key, meta]) => (
                  <label class={css.checkItem}>
                    <input
                      type='checkbox'
                      name='access'
                      value={key}
                      checked={key === 'captions'}
                    />
                    <span>{meta.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <label class={css.field}>
              <span>Description</span>
              <textarea
                id='ev-ne-desc'
                name='desc'
                rows={3}
                maxLength={600}
                placeholder='What will people learn, build, or share?'
              />
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ev-event-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class={css.primaryBtn}
              id='ev-ne-submit-btn'
            >
              Publish event
            </button>
          </footer>
        </Form>
      </div>

      <div
        class={css.modalScrim}
        id='ev-pass-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div
          class={css.modal}
          data-size='narrow'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-pass-heading'
        >
          <header class={css.modalHead}>
            <h2 id='ev-pass-heading'>Check-in pass</h2>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-modal='ev-pass-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody} data-variant='pass'>
            <p class={css.passMeta} id='ev-pass-meta' />
            <div class={css.qrShell} id='ev-qr-shell' />
            <div class={css.passCodeRow}>
              <code id='ev-pass-code' />
              <button
                type='button'
                class={css.ghostBtn}
                data-size='sm'
                id='ev-pass-copy-btn'
                onclick={overlaysBrowser.copyPassCode}
              >
                <Icon name='copy' size={13} />
                <span>Copy</span>
              </button>
            </div>
            <p class={css.fieldHint}>
              Generated locally in your browser — works offline with
              no external QR service.
            </p>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              id='ev-pass-dl-btn'
              onclick={overlaysBrowser.downloadPass}
            >
              <Icon name='download-simple' size={14} />
              <span>Download SVG</span>
            </button>
            <button
              type='button'
              class={css.primaryBtn}
              data-close-modal='ev-pass-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      <div
        class={css.modalScrim}
        id='ev-room-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div
          class={css.modal}
          role='dialog'
          aria-modal='true'
          aria-labelledby='ev-room-heading'
        >
          <header class={css.modalHead}>
            <h2 id='ev-room-heading'>Join room</h2>
            <button
              type='button'
              class={css.iconBtn}
              data-size='sm'
              data-close-modal='ev-room-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <div class={css.roomStage} id='ev-room-stage'>
              <div class={css.roomAvatar} id='ev-room-avatar'>
                You
              </div>
              <p id='ev-room-status'>
                Mic and camera start off by default.
              </p>
            </div>
            <div class={css.roomControls}>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-mic-btn'
                aria-pressed='false'
                onclick={overlaysBrowser.toggleRoomMic}
              >
                <Icon name='microphone-slash' size={15} />
                <span>Mic off</span>
              </button>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-cam-btn'
                aria-pressed='false'
                onclick={overlaysBrowser.toggleRoomCam}
              >
                <Icon name='video-camera-slash' size={15} />
                <span>Cam off</span>
              </button>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-audio-btn'
                data-active='true'
                aria-pressed='true'
                onclick={overlaysBrowser.toggleRoomAudio}
              >
                <Icon name='speaker-high' size={15} />
                <span>Audio-only</span>
              </button>
              <button
                type='button'
                class={css.ctrlBtn}
                id='ev-room-cap-btn'
                data-active='true'
                aria-pressed='true'
                onclick={overlaysBrowser.toggleRoomCaptions}
              >
                <Icon name='closed-captioning' size={15} />
                <span>Captions on</span>
              </button>
            </div>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='ev-room-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Cancel
            </button>
            <button
              type='button'
              class={css.primaryBtn}
              id='ev-room-enter-btn'
              onclick={overlaysBrowser.enterRoom}
            >
              Enter room
            </button>
          </footer>
        </div>
      </div>

      <div
        class={css.memberPop}
        id='ev-member-pop'
        role='dialog'
        aria-label='Member card'
        hidden
      />

      <div
        class={css.modalScrim}
        id='ev-lightbox'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div class={css.lightboxInner}>
          <button
            type='button'
            class={css.iconBtn}
            data-variant='lb-close'
            data-close-modal='ev-lightbox'
            aria-label='Close preview'
            onclick={overlaysBrowser.closeModal}
          >
            <Icon name='x' size={18} />
          </button>
          <img
            id='ev-lb-img'
            src=''
            alt=''
            referrerPolicy='no-referrer'
          />
          <p id='ev-lb-cap' />
        </div>
      </div>

      <div
        class={css.paletteScrim}
        id='ev-palette'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div
          class={css.palette}
          role='dialog'
          aria-modal='true'
          aria-label='Search events and commands'
        >
          <div class={css.palInputRow}>
            <Icon name='magnifying-glass' size={16} />
            <input
              id='ev-pal-input'
              type='text'
              placeholder='Jump to events, cities, views, or timezones…'
              aria-label='Search events'
              autoComplete='off'
              oninput={overlaysBrowser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={css.palList}
            id='ev-pal-list'
            onclick={overlaysBrowser.handleClick}
          >
            <button
              type='button'
              class={css.palItem}
              data-pal-action='host'
              data-pal-text='host create new event'
            >
              <span>Host an event</span>
              <small>Action</small>
            </button>
            <a
              href='/events/week'
              class={css.palItem}
              data-pal-link='true'
              data-pal-text='week calendar view'
            >
              <span>Switch to Week view</span>
              <small>View</small>
            </a>
            <a
              href='/events/month'
              class={css.palItem}
              data-pal-link='true'
              data-pal-text='month calendar view'
            >
              <span>Switch to Month view</span>
              <small>View</small>
            </a>
            <a
              href='/events/map'
              class={css.palItem}
              data-pal-link='true'
              data-pal-text='map world cities view'
            >
              <span>Switch to Map view</span>
              <small>View</small>
            </a>
            {events.map((ev) => (
              <a
                key={ev.id}
                href={`/events/${ev.id}`}
                class={css.palItem}
                data-pal-link='true'
                data-pal-text={`${ev.title} ${ev.topic} ${ev.city ?? ''} ${ev.format}`.toLowerCase()}
              >
                <span>{ev.title}</span>
                <small>{ev.city ?? FORMAT_META[ev.format].short}</small>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div
        class={css.toast}
        id='ev-toast'
        role='status'
        aria-live='polite'
        hidden
      />

      <div hidden aria-hidden='true'>
        {SPRITE_ICONS.map((name) => (
          <Icon name={name} size={14} />
        ))}
      </div>
    </>
  )
}
