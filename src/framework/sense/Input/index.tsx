import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends JsxProps {
  id?: string
  name?: string
  type?: 'text' | 'email' | 'url' | 'tel' | 'date' | 'time' | 'datetime-local'
  value?: string
  placeholder?: string
  size?: InputSize
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  autoComplete?: string
  ariaLabel?: string
  describedBy?: string
  class?: string
}

const SIZE_CLASS: Record<InputSize, string> = {
  sm: css.sm,
  md: css.md,
  lg: css.lg
}

export function Input({
  id,
  name,
  type = 'text',
  value,
  placeholder,
  size = 'md',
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
      class={cx(css.root, SIZE_CLASS[size], invalid && css.invalid, className)}
    />
  )
}
