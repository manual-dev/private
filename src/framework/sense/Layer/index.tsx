import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LayerProps extends JsxProps {
  l0?: boolean
  l1?: boolean
  l2?: boolean
  l3?: boolean
  l4?: boolean
  class?: string
}

export function Layer({
  l0 = false,
  l1 = false,
  l2 = false,
  l3 = false,
  l4 = false,
  class: className,
  children,
  ...rest
}: LayerProps): unknown {
  let level = '0'

  if (l4) {
    level = '4'
  } else if (l3) {
    level = '3'
  } else if (l2) {
    level = '2'
  } else if (l1) {
    level = '1'
  } else if (l0) {
    level = '0'
  }

  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-layer={level}
    >
      {children}
    </div>
  )
}
