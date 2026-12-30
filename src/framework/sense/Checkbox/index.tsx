import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CheckboxProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  label?: string
  description?: string
  checked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  required?: boolean
  class?: string
}

export function Checkbox({
  id,
  name,
  value,
  label,
  description,
  checked = false,
  indeterminate = false,
  disabled = false,
  required = false,
  class: className,
  ...rest
}: CheckboxProps): unknown {
  return (
    <label class={cx(css.root, disabled && css.disabled, className)}>
      <input
        {...rest}
        id={id}
        name={name}
        type='checkbox'
        value={value}
        checked={checked}
        disabled={disabled}
        required={required}
        aria-checked={indeterminate ? 'mixed' : undefined}
        data-indeterminate={indeterminate ? 'true' : undefined}
        class={css.input}
      />
      <span
        class={css.box}
        aria-hidden='true'
      />
      {label || description ? (
        <span class={css.copy}>
          {label ? <span class={css.label}>{label}</span> : null}
          {description ? (
            <span class={css.desc}>{description}</span>
          ) : null}
        </span>
      ) : null}
    </label>
  )
}
