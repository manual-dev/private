import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type SpaceScale = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface StackProps extends JsxProps {
  gap?: SpaceScale
  align?: 'stretch' | 'start' | 'center' | 'end'
  class?: string
}

export function Stack({
  gap = 4,
  align = 'stretch',
  class: className,
  children,
  ...rest
}: StackProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-gap={String(gap)}
      data-align={align}
    >
      {children}
    </div>
  )
}
