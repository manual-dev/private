import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InlineCodeProps extends JsxProps {
  class?: string
}

export function InlineCode({
  class: className,
  children,
  ...rest
}: InlineCodeProps): unknown {
  return (
    <code
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </code>
  )
}
