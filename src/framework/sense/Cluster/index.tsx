import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ClusterProps extends JsxProps {
  gap?: 1 | 2 | 3 | 4 | 5
  align?: 'start' | 'center' | 'end'
  justify?: 'start' | 'center' | 'end' | 'between'
  class?: string
}

export function Cluster({
  gap = 2,
  align = 'center',
  justify = 'start',
  class: className,
  children,
  ...rest
}: ClusterProps): unknown {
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
