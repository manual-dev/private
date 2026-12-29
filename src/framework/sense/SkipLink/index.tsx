import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SkipLinkProps extends JsxProps {
  href?: string
  class?: string
}

export function SkipLink({
  href = '#window-body',
  class: className,
  children = 'Skip to content',
  ...rest
}: SkipLinkProps): unknown {
  return (
    <a
      {...rest}
      href={href}
      class={cx(css.root, className)}
    >
      {children}
    </a>
  )
}
