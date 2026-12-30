import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface PasswordInputProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  autoComplete?: string
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function PasswordInput({
  id,
  name,
  value,
  placeholder,
  invalid = false,
  disabled = false,
  required = false,
  autoComplete = 'current-password',
  ariaLabel,
  describedBy,
  class: className,
  ...rest
}: PasswordInputProps): unknown {
  return (
    <div
      data-password-wrap=''
      class={cx(css.wrap, invalid && css.invalid, className)}
    >
      <input
        {...rest}
        id={id}
        name={name}
        type='password'
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autocomplete={autoComplete}
        aria-label={ariaLabel}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={describedBy}
        class={css.input}
      />
      <button
        type='button'
        class={css.toggle}
        aria-label='Show password'
        aria-pressed='false'
        disabled={disabled}
        onclick={browser.togglePasswordVisibility}
      >
        <Icon
          name='eye'
          size={15}
          class={css.iconShow}
        />
        <Icon
          name='eye-slash'
          size={15}
          class={css.iconHide}
        />
      </button>
    </div>
  )
}
