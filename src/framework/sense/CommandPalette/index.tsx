import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CommandPaletteItem {
  id: string
  label: string
  group?: string
  hint?: string
  icon?: string
  href?: string
  action?: string
  event?: string
  searchText?: string
}

export interface CommandPaletteProps extends JsxProps {
  id: string
  label?: string
  placeholder?: string
  openEvent?: string
  items: readonly CommandPaletteItem[]
  class?: string
}

export function CommandPalette({
  id,
  label = 'Command palette',
  placeholder = 'Jump to a page or run a command…',
  openEvent,
  items,
  class: className,
  ...rest
}: CommandPaletteProps): unknown {
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const firstId = items[0] ? `${id}-opt-${items[0].id}` : undefined

  return (
    <dialog
      {...rest}
      id={id}
      closedby='any'
      aria-label={label}
      data-open-event={openEvent}
      onclick={browser.closeCommandPalette}
      onload={browser.setupCommandPalette}
      class={cx(css.root, className)}
    >
      <div class={css.surface}>
        <div class={css.searchRow}>
          <Icon
            name='magnifying-glass'
            size={16}
            class={css.searchIcon}
          />
          <input
            id={inputId}
            type='text'
            role='combobox'
            aria-expanded='true'
            aria-autocomplete='list'
            aria-controls={listId}
            aria-activedescendant={firstId}
            aria-label={placeholder}
            placeholder={placeholder}
            oninput={browser.filterCommandPalette}
            onkeydown={browser.handlePaletteKeydown}
            class={css.input}
          />
          <kbd class={css.esc}>Esc</kbd>
        </div>
        <div
          id={listId}
          role='listbox'
          aria-label='Commands'
          class={css.list}
        >
          {items.map((item, idx) => {
            const optionId = `${id}-opt-${item.id}`
            const content = (
              <>
                {item.icon ? (
                  <Icon
                    name={item.icon}
                    size={15}
                    class={css.itemIcon}
                  />
                ) : null}
                <span class={css.itemLabel}>{item.label}</span>
                {item.hint ? (
                  <span class={css.itemHint}>{item.hint}</span>
                ) : null}
              </>
            )

            return item.href ? (
              <a
                key={item.id}
                id={optionId}
                href={item.href}
                role='option'
                aria-selected={idx === 0 ? 'true' : 'false'}
                data-pal-text={item.searchText}
                onclick={browser.handlePaletteOptionClick}
                class={css.option}
              >
                {content}
              </a>
            ) : (
              <button
                key={item.id}
                id={optionId}
                type='button'
                role='option'
                aria-selected={idx === 0 ? 'true' : 'false'}
                data-pal-action={item.action}
                data-pal-event={item.event}
                data-pal-text={item.searchText}
                onclick={browser.handlePaletteOptionClick}
                class={css.option}
              >
                {content}
              </button>
            )
          })}
        </div>
      </div>
    </dialog>
  )
}
