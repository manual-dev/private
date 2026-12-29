import { Icon } from '#ui'

import { listPaletteWikiPages } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function CommandPalette() {
  const pages = await listPaletteWikiPages()

  return (
    <div
      class={css.paletteScrim}
      id='wk-palette'
      onclick={browser.dismissPalette}
      onload={browser.setupCommandPalette}
      hidden
    >
      <div
        class={css.palette}
        role='dialog'
        aria-modal='true'
        aria-label='Search wiki and commands'
      >
        <div class={css.palInputRow}>
          <Icon name='magnifying-glass' size={16} />
          <input
            id='wk-pal-input'
            type='text'
            placeholder='Search pages, headings, or body text…'
            aria-label='Search wiki'
            autoComplete='off'
            oninput={browser.filterPalette}
          />
          <kbd>ESC</kbd>
        </div>
        <div
          class={css.palList}
          id='wk-pal-list'
          onclick={browser.handleClick}
        >
          <button
            type='button'
            class={css.palItem}
            data-pal-action='new'
            data-pal-text='new wiki page create'
          >
            <span>Create new page</span>
            <small>Action</small>
          </button>
          <a
            href='/wiki/graph'
            class={css.palItem}
            data-pal-link='true'
            data-pal-text='graph knowledge map links'
          >
            <span>Open link graph</span>
            <small>View</small>
          </a>
          {pages.map((page) => (
            <a
              key={page.id}
              href={`/wiki/page/${encodeURIComponent(page.id)}`}
              class={css.palItem}
              data-pal-link='true'
              data-pal-text={`${page.title} ${page.folder} ${page.status}`.toLowerCase()}
            >
              <span>{page.title}</span>
              <small>{page.folder}</small>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
