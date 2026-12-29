import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type SplitRatio = '50/50' | '60/40' | '40/60' | '70/30' | '30/70'

export interface SplitProps extends JsxProps {
  ratio?: SplitRatio
  gap?: 3 | 4 | 5 | 6 | 7
  align?: 'start' | 'center' | 'stretch'
  class?: string
}

export function Split({
  ratio = '60/40',
  gap = 5,
  align = 'start',
  class: className,
  children,
  ...rest
}: SplitProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-ratio={ratio}
      data-gap={String(gap)}
      data-align={align}
    >
      {children}
    </div>
  )
}
