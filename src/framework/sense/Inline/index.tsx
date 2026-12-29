import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InlineProps extends JsxProps {
  gap?: 1 | 2 | 3 | 4 | 5 | 6
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between'
  class?: string
}

export function Inline({
  gap = 3,
  align = 'center',
  justify = 'start',
  class: className,
  children,
  ...rest
}: InlineProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-gap={String(gap)}
      data-align={align}
      data-justify={justify}
    >
      {children}
    </div>
  )
}
