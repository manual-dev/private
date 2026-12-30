import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface CardDescriptionProps extends JsxProps {
  class?: string
}

export function CardDescription({
  class: className,
  children,
  ...rest
}: CardDescriptionProps): unknown {
  return (
    <p
      {...rest}
      class={cx(css.desc, className)}
    >
      {children}
    </p>
  )
}
