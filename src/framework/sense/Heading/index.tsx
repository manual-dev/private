import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export interface HeadingProps extends JsxProps {
  as?: HeadingLevel
  xs?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  xl?: boolean
  xxl?: boolean
  metric?: boolean
  muted?: boolean
  accent?: boolean
  serif?: boolean
  balance?: boolean
  class?: string
}

export function Heading({
  as = 'h2',
  xs = false,
  sm = false,
  md = false,
  lg = false,
  xl = false,
  xxl = false,
  metric = false,
  muted = false,
  accent = false,
  serif = false,
  balance = true,
  class: className,
  children,
  ...rest
}: HeadingProps): unknown {
  const Tag = as
  let sizeClass = css.lg

  if (xs) {
    sizeClass = css.xs
  } else if (sm) {
    sizeClass = css.sm
  } else if (md) {
    sizeClass = css.md
  } else if (xl) {
    sizeClass = css.xl
  } else if (xxl) {
    sizeClass = css.xxl
  } else if (metric) {
    sizeClass = css.metric
  } else if (lg) {
    sizeClass = css.lg
  }

  let toneClass = css.ink

  if (muted) {
    toneClass = css.muted
  } else if (accent) {
    toneClass = css.accent
  }

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        sizeClass,
        toneClass,
        serif && css.serif,
        balance && css.balance,
        className
      )}
    >
      {children}
    </Tag>
  )
}
