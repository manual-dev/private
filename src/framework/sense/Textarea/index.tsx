import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TextareaProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  rows?: number
  maxLength?: number
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function Textarea({
  id,
  name,
  value,
  placeholder,
  rows = 4,
  maxLength,
  invalid = false,
  disabled = false,
  readOnly = false,
  required = false,
  ariaLabel,
  describedBy,
  class: className,
  ...rest
}: TextareaProps): unknown {
  const showCount = typeof maxLength === 'number' && maxLength > 0

  return (
    <div class={cx(css.wrap, className)}>
      <textarea
        {...rest}
        id={id}
        name={name}
        rows={rows}
        maxlength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        readonly={readOnly}
        required={required}
        aria-label={ariaLabel}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={describedBy}
        class={cx(css.root, invalid && css.invalid)}
      >
        {value ?? ''}
      </textarea>
      {showCount ? (
        <span
          class={css.count}
          aria-hidden='true'
        >
          {(value ?? '').length} / {maxLength}
        </span>
      ) : null}
    </div>
  )
}
