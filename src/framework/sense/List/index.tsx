import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ListProps extends JsxProps {
  as?: 'ul' | 'ol'
  plain?: boolean
  divided?: boolean
  interactive?: boolean
  gapSm?: boolean
  gapMd?: boolean
  class?: string
}

export function List({
  as = 'ul',
  plain = false,
  divided = false,
  interactive = false,
  gapSm = false,
  gapMd = false,
  class: className,
  children,
  ...rest
}: ListProps): unknown {
  const Tag = as
  let variantClass: string | undefined

  if (divided) {
    variantClass = css.divided
  } else if (interactive) {
    variantClass = css.interactive
  } else if (plain) {
    variantClass = undefined
  }

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        variantClass,
        gapSm && css.gapSm,
        gapMd && css.gapMd,
        className
      )}
    >
      {children}
    </Tag>
  )
}
