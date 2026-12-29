import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import { clearSearchInput } from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SearchInputProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  ariaLabel?: string
  clearable?: boolean
  size?: 'sm' | 'md' | 'lg'
  class?: string
}

export function SearchInput({
  id,
  name = 'q',
  value,
  placeholder = 'Search…',
  ariaLabel = 'Search',
  clearable = true,
  size = 'md',
  class: className,
  ...rest
}: SearchInputProps): unknown {
  return (
    <div
      data-search-wrap=''
      class={cx(css.wrap, size === 'sm' && css.sm, size === 'lg' && css.lg, className)}
    >
      <span class={css.lead} aria-hidden='true'>
        <Icon name='magnifying-glass' size={size === 'sm' ? 13 : 15} />
      </span>
      <input
        {...rest}
        id={id}
        name={name}
        type='search'
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        class={css.input}
      />
      {clearable ? (
        <button
          type='button'
          class={css.clear}
          aria-label='Clear search'
          onclick={clearSearchInput}
        >
          <Icon name='x' size={13} />
        </button>
      ) : null}
    </div>
  )
}
