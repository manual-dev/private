import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SkeletonProps extends JsxProps {
  line?: boolean
  circle?: boolean
  block?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  short?: boolean
  class?: string
}

export function Skeleton({
  line = false,
  circle = false,
  block = false,
  sm = false,
  md = false,
  lg = false,
  short = false,
  class: className,
  ...rest
}: SkeletonProps): unknown {
  let shapeClass = css.line

  if (circle) {
    shapeClass = css.circle
  } else if (block) {
    shapeClass = css.block
  } else if (line) {
    shapeClass = css.line
  }

  return (
    <span
      {...rest}
      aria-hidden='true'
      class={cx(
        css.root,
        shapeClass,
        sm && css.sm,
        md && css.md,
        lg && css.lg,
        short && css.short,
        className
      )}
    />
  )
}
