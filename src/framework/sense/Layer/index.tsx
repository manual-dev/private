import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type LayerLevel = 0 | 1 | 2 | 3 | 4

export interface LayerProps extends JsxProps {
  level?: LayerLevel
  class?: string
}

export function Layer({
  level = 0,
  class: className,
  children,
  ...rest
}: LayerProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-layer={String(level)}
    >
      {children}
    </div>
  )
}
