import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type CanvasWidth = 'narrow' | 'default' | 'wide' | 'full'

export interface CanvasProps extends JsxProps {
  width?: CanvasWidth
  padded?: boolean
  class?: string
}

export function Canvas({
  width = 'default',
  padded = true,
  class: className,
  children,
  ...rest
}: CanvasProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-width={width}
      data-padded={padded ? 'true' : 'false'}
    >
      {children}
    </div>
  )
}
