import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SectionProps extends JsxProps {
  gap?: 2 | 3 | 4 | 5 | 6
  class?: string
}

export function Section({
  gap = 4,
  class: className,
  children,
  ...rest
}: SectionProps): unknown {
  return (
    <section
      {...rest}
      class={cx(css.root, className)}
      data-gap={String(gap)}
    >
      {children}
    </section>
  )
}
