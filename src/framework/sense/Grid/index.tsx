import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface GridProps extends JsxProps {
  cols?: 1 | 2 | 3 | 4 | 5 | 6
  minItemWidth?: string
  gap?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  class?: string
}

export function Grid({
  cols,
  minItemWidth,
  gap = 4,
  class: className,
  style,
  children,
  ...rest
}: GridProps): unknown {
  const dynamicStyle = minItemWidth
    ? `grid-template-columns:repeat(auto-fill,minmax(${minItemWidth},1fr))${style ? `;${style}` : ''}`
    : style

  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-cols={cols && !minItemWidth ? String(cols) : undefined}
      data-gap={String(gap)}
      style={dynamicStyle}
    >
      {children}
    </div>
  )
}
