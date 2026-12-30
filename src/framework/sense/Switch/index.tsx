import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SwitchProps extends JsxProps {
  id?: string
  name?: string
  value?: string
  checked?: boolean
  disabled?: boolean
  ariaLabel?: string
  describedBy?: string
  class?: string
}

export function Switch({
  id,
  name,
  value = '1',
  checked = false,
  disabled = false,
  ariaLabel,
  describedBy,
  class: className,
  ...rest
}: SwitchProps): unknown {
  return (
    <label class={cx(css.root, disabled && css.disabled, className)}>
      <input
        {...rest}
        id={id}
        name={name}
        value={value}
        type='checkbox'
        role='switch'
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-checked={checked ? 'true' : 'false'}
        aria-describedby={describedBy}
        class={css.input}
      />
      <span
        class={css.track}
        aria-hidden='true'
      >
        <span class={css.knob} />
      </span>
    </label>
  )
}
