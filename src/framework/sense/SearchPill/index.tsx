import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SearchPillProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  ariaLabel?: string
  md?: boolean
  lg?: boolean
  trailing?: unknown
  class?: string
}

export function SearchPill({
  id,
  name = 'q',
  value,
  placeholder = 'Search…',
  ariaLabel = 'Search',
  md = false,
  lg = false,
  trailing,
  class: className,
  ...rest
}: SearchPillProps): unknown {
  const isLg = lg && !md

  return (
    <div class={cx(css.root, isLg && css.lg, className)}>
      <span
        class={css.icon}
        aria-hidden='true'
      >
        <Icon
          name='magnifying-glass'
          size={isLg ? 16 : 14}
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
      {trailing ? <span class={css.trailing}>{trailing}</span> : null}
    </div>
  )
}
