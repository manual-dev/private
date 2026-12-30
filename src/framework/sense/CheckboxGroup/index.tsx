import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CheckboxGroupProps extends JsxProps {
  legend: string
  description?: string
  orientation?: 'vertical' | 'horizontal'
  class?: string
}

export function CheckboxGroup({
  legend,
  description,
  orientation = 'vertical',
  class: className,
  children,
  ...rest
}: CheckboxGroupProps): unknown {
  return (
    <fieldset
      {...rest}
      class={cx(css.root, className)}
    >
      <legend class={css.legend}>{legend}</legend>
      {description ? <p class={css.desc}>{description}</p> : null}
      <div
        class={cx(
          css.list,
          orientation === 'horizontal' && css.horizontal
        )}
      >
        {children}
      </div>
    </fieldset>
  )
}
