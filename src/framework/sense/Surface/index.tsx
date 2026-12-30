import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type SurfaceElevation = 0 | 1 | 2 | 3 | 4
export type SurfaceRadius =
  'none' | 'inner' | 'ctrl' | 'media' | 'card' | 'modal'
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg'

export interface SurfaceProps extends JsxProps {
  elevation?: SurfaceElevation
  radius?: SurfaceRadius
  padding?: SurfacePadding
  bordered?: boolean
  class?: string
}

export function Surface({
  elevation = 1,
  radius = 'card',
  padding = 'md',
  bordered = true,
  class: className,
  children,
  ...rest
}: SurfaceProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-elev={String(elevation)}
      data-radius={radius}
      data-pad={padding}
      data-bordered={bordered ? 'true' : 'false'}
    >
      {children}
    </div>
  )
}
