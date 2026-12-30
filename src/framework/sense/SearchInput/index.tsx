import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SearchInputProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  ariaLabel?: string
  clearable?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  class?: string
}

export function SearchInput({
  id,
  name = 'q',
  value,
  placeholder = 'Search…',
  ariaLabel = 'Search',
  clearable = true,
  sm = false,
  md = false,
  lg = false,
  class: className,
  ...rest
}: SearchInputProps): unknown {
  let sizeClass: string | undefined
  let iconSize = 15

  if (sm) {
    sizeClass = css.sm
    iconSize = 13
  } else if (lg) {
    sizeClass = css.lg
    iconSize = 16
  } else if (md) {
    sizeClass = undefined
  }

  return (
    <div
      data-search-wrap=''
      class={cx(css.wrap, sizeClass, className)}
    >
      <span
        class={css.lead}
        aria-hidden='true'
      >
        <Icon
          name='magnifying-glass'
          size={iconSize}
        />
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
          onclick={browser.clearSearchInput}
        >
          <Icon
            name='x'
            size={13}
          />
        </button>
      ) : null}
    </div>
  )
}
