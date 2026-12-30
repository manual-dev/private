import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { NavGroup } from './Group/index.tsx'
export { NavItem } from './Item/index.tsx'

export type { NavGroupProps } from './Group/index.tsx'
export type { NavItemProps } from './Item/index.tsx'

export interface PaneNavProps extends JsxProps {
  ariaLabel: string
  class?: string
}

export function PaneNav({
  ariaLabel,
  class: className,
  children,
  ...rest
}: PaneNavProps): unknown {
  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      class={cx(css.root, className)}
    >
      {children}
    </nav>
  )
}
