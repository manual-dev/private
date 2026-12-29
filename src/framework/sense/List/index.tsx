import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ListProps extends JsxProps {
  as?: 'ul' | 'ol'
  variant?: 'plain' | 'divided' | 'interactive'
  gap?: 'none' | 'sm' | 'md'
  class?: string
}

export function List({
  as = 'ul',
  variant = 'plain',
  gap = 'none',
  class: className,
  children,
  ...rest
}: ListProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        variant === 'divided' && css.divided,
        variant === 'interactive' && css.interactive,
        gap === 'sm' && css.gapSm,
        gap === 'md' && css.gapMd,
        className
      )}
    >
      {children}
    </Tag>
  )
}
