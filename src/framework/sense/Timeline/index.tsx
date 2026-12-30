import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { TimelineItem } from './Item/index.tsx'
export type { TimelineItemProps } from './Item/index.tsx'

export interface TimelineProps extends JsxProps {
  class?: string
}

export function Timeline({
  class: className,
  children,
  ...rest
}: TimelineProps): unknown {
  return (
    <ol
      {...rest}
      class={cx(css.root, className)}
    >
      {children}
    </ol>
  )
}
