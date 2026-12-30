import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface AccordionProps extends JsxProps {
  class?: string
}

export function Accordion({
  class: className,
  children,
  ...rest
}: AccordionProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </div>
  )
}
