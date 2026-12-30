import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from '#sense'
import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const FORMAT_META = {
  virtual: { label: 'Virtual', icon: 'video-camera' },
  physical: { label: 'In-person', icon: 'map-pin' },
  hybrid: { label: 'Hybrid', icon: 'globe' }
} as const

const ACCESS_OPTIONS = [
  ['step-free', 'Step-free access'],
  ['captions', 'Live captions'],
  ['quiet-corner', 'Quiet corner'],
  ['child-friendly', 'Child-friendly']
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

const CITY_NAMES = [
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
] as const

export function HostEventDialog() {
  return (
    <Dialog
      id='ev-event-modal'
      labelledBy='ev-modal-title'
      md
      onload={browser.setupHostEventDialog}
    >
      <DialogHeader
        titleId='ev-modal-title'
        title='Host an event'
      />
      <Form
        action={api.createEvent}
        class={css.modalForm}
        id='ev-event-form'
        onsubmit={browser.closeModal}
      >
        <DialogBody>
          <input
            type='hidden'
            name='format'
            id='ev-ne-format-input'
            value='virtual'
          />
          <label class={css.field}>
            <span>Title</span>
            <input
              id='ev-ne-title'
              name='title'
              type='text'
              required
              maxlength={120}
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
              {(['virtual', 'physical', 'hybrid'] as const).map(
                (fmt) => (
                  <button
                    type='button'
                    class={css.formatOpt}
                    data-ne-format={fmt}
                    data-active={fmt === 'virtual' ? 'true' : 'false'}
                    onclick={browser.selectNewEventFormat}
                  >
                    <Icon
                      name={FORMAT_META[fmt].icon}
                      size={14}
                    />
                    <span>{FORMAT_META[fmt].label}</span>
                  </button>
                )
              )}
            </div>
          </div>

          <div class={css.formGrid}>
            <label class={css.field}>
              <span>Date</span>
              <input
                id='ev-ne-date'
                name='date'
                type='date'
                required
              />
            </label>
            <label class={css.field}>
              <span>Start time</span>
              <input
                id='ev-ne-time'
                name='time'
                type='time'
                required
              />
            </label>
            <label class={css.field}>
              <span>Duration</span>
              <select
                id='ev-ne-duration'
                name='durationMin'
              >
                <option value='45'>45 min</option>
                <option value='60'>1 hour</option>
                <option
                  value='90'
                  selected
                >
                  90 min
                </option>
                <option value='120'>2 hours</option>
                <option value='150'>2h 30m</option>
              </select>
            </label>
          </div>
          <p
            class={css.fieldHint}
            id='ev-ne-tz-note'
          >
            Times interpreted in your active timezone.
          </p>

          <div
            class={css.formGrid}
            data-cols='2'
            id='ev-ne-virtual-fields'
          >
            <label class={css.field}>
              <span>Room platform</span>
              <select
                id='ev-ne-platform'
                name='platform'
              >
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
              <select
                id='ev-ne-city'
                name='city'
              >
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
              <select
                id='ev-ne-topic'
                name='topic'
              >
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
                maxlength={40}
              />
            </label>
          </div>

          <div class={css.field}>
            <span>Accessibility</span>
            <div class={css.checkGrid}>
              {ACCESS_OPTIONS.map(([key, label]) => (
                <label class={css.checkItem}>
                  <input
                    type='checkbox'
                    name='access'
                    value={key}
                    checked={key === 'captions'}
                  />
                  <span>{label}</span>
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
              maxlength={600}
              placeholder='What will people learn, build, or share?'
            />
          </label>
        </DialogBody>
        <DialogFooter>
          <Button
            type='button'
            ghost
            sm
            onclick={browser.closeModal}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            primary
            sm
            id='ev-ne-submit-btn'
          >
            Publish event
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
