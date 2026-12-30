import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface RadioProps extends JsxProps {
  id?: string
  name: string
  value: string
  label?: string
  description?: string
  checked?: boolean
  disabled?: boolean
  required?: boolean
  class?: string
}

export function Radio({
  id,
  name,
  value,
  label,
  description,
  checked = false,
  disabled = false,
  required = false,
  class: className,
  ...rest
}: RadioProps): unknown {
  return (
    <label class={cx(css.root, disabled && css.disabled, className)}>
      <input
        {...rest}
        id={id}
        name={name}
        type='radio'
        value={value}
        checked={checked}
        disabled={disabled}
        required={required}
        class={css.input}
      />
      <span
        class={css.dot}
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
