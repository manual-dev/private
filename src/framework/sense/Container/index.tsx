import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ContainerProps extends JsxProps {
  name?: string
  class?: string
}

export function Container({
  name,
  class: className,
  children,
  ...rest
}: ContainerProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      style={name ? `container-name:${name}` : undefined}
    >
      {children}
    </div>
  )
}
