import { Icon } from '#ui'
import { listPaletteEvents } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const FORMAT_SHORT = {
  virtual: 'Online',
  physical: 'Venue',
  hybrid: 'Hybrid'
} as const

export async function CommandPalette() {
  const events = await listPaletteEvents()

  return (
    <div
      class={css.paletteScrim}
      id='ev-palette'
      onclick={browser.dismissPalette}
      onload={browser.setupCommandPalette}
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
            oninput={browser.filterPalette}
          />
          <kbd>ESC</kbd>
        </div>
        <div
          class={css.palList}
          id='ev-pal-list'
          onclick={browser.handleClick}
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
              <small>{ev.city ?? FORMAT_SHORT[ev.format]}</small>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
