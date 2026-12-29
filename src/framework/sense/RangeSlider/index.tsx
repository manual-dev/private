import { cx } from '../_internal/cx.ts'
import { syncRangeSlider } from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface RangeSliderProps extends JsxProps {
  id?: string
  name?: string
  min?: number
  max?: number
  step?: number
  value?: number
  unit?: string
  ariaLabel?: string
  describedBy?: string
  disabled?: boolean
  class?: string
}

export function RangeSlider({
  id,
  name,
  min = 0,
  max = 100,
  step = 1,
  value = 50,
  unit = '',
  ariaLabel,
  describedBy,
  disabled = false,
  class: className,
  ...rest
}: RangeSliderProps): unknown {
  const clamped = Math.min(max, Math.max(min, value))
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0
  const valueText = `${clamped}${unit}`

  return (
    <div
      data-range-wrap=''
      class={cx(css.root, className)}
    >
      <input
        {...rest}
        id={id}
        name={name}
        type='range'
        min={min}
        max={max}
        step={step}
        value={clamped}
        disabled={disabled}
        data-unit={unit}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-valuetext={valueText}
        style={`--pct:${pct}%`}
        oninput={syncRangeSlider}
        class={css.input}
      />
      <output
        for={id}
        class={css.output}
      >
        {valueText}
      </output>
    </div>
  )
}
