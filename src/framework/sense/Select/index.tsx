import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  options?: readonly SelectOption[]
  size?: 'sm' | 'md' | 'lg'
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function Select({
  id,
  name,
  value,
  options,
  size = 'md',
  invalid = false,
  disabled = false,
  required = false,
  ariaLabel,
  describedBy,
  class: className,
  children,
  ...rest
}: SelectProps): unknown {
  return (
    <div class={cx(css.wrap, className)}>
      <select
        {...rest}
        id={id}
        name={name}
        disabled={disabled}
        required={required}
        aria-label={ariaLabel}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={describedBy}
        class={cx(
          css.root,
          size === 'sm' && css.sm,
          size === 'lg' && css.lg,
          invalid && css.invalid
        )}
      >
        {options
          ? options.map((opt) => (
              <option
                value={opt.value}
                selected={value !== undefined && opt.value === value}
                disabled={opt.disabled}
              >
                {opt.label}
              </option>
            ))
          : children}
      </select>
      <span class={css.chevron} aria-hidden='true'>
        <Icon name='caret-down' size={13} />
      </span>
    </div>
  )
}
