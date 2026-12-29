import { Icon } from '#ui'

import { listPaletteThreads } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function CommandPalette() {
  const threads = await listPaletteThreads()

  return (
    <div
      class={css.paletteBackdrop}
      id='fr-palette'
      hidden
      role='dialog'
      aria-modal='true'
      aria-label='Command palette'
      onclick={browser.handleBackdropClick}
      onload={browser.setupCommandPalette}
    >
      <div class={css.paletteBox}>
        <div class={css.palInputRow}>
          <Icon
            name='magnifying-glass'
            size={15}
          />
          <input
            id='fr-palette-input'
            type='text'
            placeholder='Jump to thread, channel, action, or audio…'
            aria-label='Command search'
            oninput={browser.filterPalette}
          />
          <kbd>ESC</kbd>
        </div>
        <div
          class={css.palList}
          id='fr-palette-list'
        >
          {threads.map((thread, idx) => (
            <a
              href={`/forum/${encodeURIComponent(thread.id)}`}
              class={css.palItem}
              data-pal-item='true'
              data-selected={idx === 0 ? 'true' : undefined}
              onclick={browser.closePalette}
            >
              <span>{thread.title}</span>
              <span>
                {thread.channelLabel} · {thread.num}
              </span>
            </a>
          ))}
          <button
            type='button'
            class={css.palItem}
            data-pal-item='true'
            data-pal-action='new-thread'
            onclick={browser.runPaletteAction}
          >
            <span>New thread</span>
            <span>N</span>
          </button>
          <button
            type='button'
            class={css.palItem}
            data-pal-item='true'
            data-pal-action='focus-mode'
            onclick={browser.runPaletteAction}
          >
            <span>Toggle focus mode</span>
            <span>F</span>
          </button>
          <button
            type='button'
            class={css.palItem}
            data-pal-item='true'
            data-pal-action='jump-solution'
            onclick={browser.runPaletteAction}
          >
            <span>Jump to accepted answer</span>
            <span>H</span>
          </button>
          <button
            type='button'
            class={css.palItem}
            data-pal-item='true'
            data-pal-action='toggle-player'
            onclick={browser.runPaletteAction}
          >
            <span>Play / Pause audio</span>
            <span>Space</span>
          </button>
          <button
            type='button'
            class={css.palItem}
            data-pal-item='true'
            data-pal-action='themes'
            onclick={browser.runPaletteAction}
          >
            <span>Appearance &amp; themes</span>
            <span>T</span>
          </button>
        </div>
      </div>
    </div>
  )
}
