import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SkeletonProps extends JsxProps {
  shape?: 'line' | 'circle' | 'block'
  width?: string
  height?: string
  class?: string
}

export function Skeleton({
  shape = 'line',
  width,
  height,
  class: className,
  ...rest
}: SkeletonProps): unknown {
  const inlineSize = width ? `inline-size:${width}` : ''
  const blockSize = height ? `block-size:${height}` : ''
  const style = [inlineSize, blockSize].filter(Boolean).join(';') || undefined

  return (
    <span
      {...rest}
      aria-hidden='true'
      style={style}
      class={cx(
        css.root,
        shape === 'circle' && css.circle,
        shape === 'block' && css.block,
        className
      )}
    />
  )
}
