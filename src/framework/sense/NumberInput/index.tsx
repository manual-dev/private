import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface NumberInputProps extends JsxProps {
  id?: string
  name?: string
  value?: number | string
  min?: number
  max?: number
  step?: number
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function NumberInput({
  id,
  name,
  value,
  min,
  max,
  step,
  placeholder,
  invalid = false,
  disabled = false,
  required = false,
  ariaLabel,
  describedBy,
  class: className,
  ...rest
}: NumberInputProps): unknown {
  return (
    <input
      {...rest}
      id={id}
      name={name}
      type='number'
      inputmode='numeric'
      value={value}
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      aria-label={ariaLabel}
      aria-invalid={invalid ? 'true' : undefined}
      aria-describedby={describedBy}
      class={cx(css.root, invalid && css.invalid, className)}
    />
  )
}
