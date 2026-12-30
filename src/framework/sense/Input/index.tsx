import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InputProps extends JsxProps {
  id?: string
  name?: string
  type?:
    | 'text'
    | 'email'
    | 'url'
    | 'tel'
    | 'date'
    | 'time'
    | 'datetime-local'
  value?: string
  placeholder?: string
  sm?: boolean
  md?: boolean
  lg?: boolean
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  autoComplete?: string
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function Input({
  id,
  name,
  type = 'text',
  value,
  placeholder,
  sm = false,
  md = false,
  lg = false,
  invalid = false,
  disabled = false,
  readOnly = false,
  required = false,
  autoComplete,
  ariaLabel,
  describedBy,
  class: className,
  ...rest
}: InputProps): unknown {
  let sizeClass = css.md

  if (sm) {
    sizeClass = css.sm
  } else if (lg) {
    sizeClass = css.lg
  } else if (md) {
    sizeClass = css.md
  }

  return (
    <input
      {...rest}
      id={id}
      name={name}
      type={type}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readonly={readOnly}
      required={required}
      autocomplete={autoComplete}
      aria-label={ariaLabel}
      aria-invalid={invalid ? 'true' : undefined}
      aria-describedby={describedBy}
      class={cx(
        css.root,
        sizeClass,
        invalid && css.invalid,
        className
      )}
    />
  )
}
