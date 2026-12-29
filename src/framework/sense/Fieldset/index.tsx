import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface FieldsetProps extends JsxProps {
  legend: string
  description?: string
  gap?: 'sm' | 'md'
  class?: string
}

export function Fieldset({
  legend,
  description,
  gap = 'md',
  class: className,
  children,
  ...rest
}: FieldsetProps): unknown {
  return (
    <fieldset
      {...rest}
      class={cx(css.root, gap === 'sm' && css.sm, className)}
    >
      <legend class={css.legend}>{legend}</legend>
      {description ? <p class={css.desc}>{description}</p> : null}
      <div class={css.body}>{children}</div>
    </fieldset>
  )
}
