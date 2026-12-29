import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface HintProps extends JsxProps {
  id?: string
  class?: string
}

export function Hint({
  id,
  class: className,
  children,
  ...rest
}: HintProps): unknown {
  return (
    <p
      {...rest}
      id={id}
      class={cx(css.root, className)}
    >
      {children}
    </p>
  )
}
