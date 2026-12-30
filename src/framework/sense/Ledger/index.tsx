import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { LedgerRow } from './Row/index.tsx'
export type { LedgerRowProps } from './Row/index.tsx'

export interface LedgerProps extends JsxProps {
  as?: 'ul' | 'dl'
  class?: string
}

export function Ledger({
  as = 'ul',
  class: className,
  children,
  ...rest
}: LedgerProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(css.root, as === 'dl' && css.dl, className)}
    >
      {children}
    </Tag>
  )
}
