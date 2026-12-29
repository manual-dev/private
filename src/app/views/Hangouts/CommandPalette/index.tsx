import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function CommandPalette({
  rooms
}: {
  rooms: Array<{ id: string; name: string; vibe: string }>
}) {
  return (
    <div
      class={css.paletteBackdrop}
      id='hg-palette'
      hidden
      role='dialog'
      aria-modal='true'
      aria-label='Hangout commands'
      onload={browser.setupCommandPalette}
    >
      <div class={css.paletteBox}>
        <div class={css.palInputRow}>
          <Icon name='magnifying-glass' size={16} />
          <input
            id='hg-palette-input'
            type='text'
            placeholder='Jump to room, layout, dim lights, or mark moment…'
            aria-label='Command search'
            oninput={browser.filterPalette}
          />
          <kbd>ESC</kbd>
        </div>
        <div class={css.palList} id='hg-palette-list'>
          {rooms.map((room) => (
            <a
              key={room.id}
              href={`/hangouts/${encodeURIComponent(room.id)}`}
              class={css.palItem}
              data-pal-item='true'
              onclick={browser.closePalette}
            >
              <span>{room.name}</span>
              <span>{room.vibe}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
