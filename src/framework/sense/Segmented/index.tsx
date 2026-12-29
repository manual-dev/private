import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SegmentedOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SegmentedProps extends JsxProps {
  name: string
  legend: string
  options: readonly SegmentedOption[]
  value: string
  size?: 'sm' | 'md'
  class?: string
}

export function Segmented({
  name,
  legend,
  options,
  value,
  size = 'md',
  class: className,
  ...rest
}: SegmentedProps): unknown {
  return (
    <fieldset
      {...rest}
      class={cx(css.root, size === 'sm' && css.sm, className)}
    >
      <legend class={css.srOnly}>{legend}</legend>
      {options.map((opt) => (
        <label class={cx(css.item, opt.disabled && css.disabled)}>
          <input
            type='radio'
            name={name}
            value={opt.value}
            checked={opt.value === value}
            disabled={opt.disabled}
            class={css.input}
          />
          <span class={css.label}>{opt.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
