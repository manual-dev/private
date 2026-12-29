import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LeadProps extends JsxProps {
  class?: string
}

export function Lead({
  class: className,
  children,
  ...rest
}: LeadProps): unknown {
  return (
    <p
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </p>
  )
}
