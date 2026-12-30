import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type TextElement = 'p' | 'span' | 'div'

export interface TextProps extends JsxProps {
  as?: TextElement
  muted?: boolean
  subtle?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  xs?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  medium?: boolean
  semibold?: boolean
  truncate?: boolean
  tabular?: boolean
  class?: string
}

export function Text({
  as = 'p',
  muted = false,
  subtle = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  xs = false,
  sm = false,
  md = false,
  lg = false,
  medium = false,
  semibold = false,
  truncate = false,
  tabular = false,
  class: className,
  children,
  ...rest
}: TextProps): unknown {
  const Tag = as

  let toneClass = css.ink

  if (muted) {
    toneClass = css.muted
  } else if (subtle) {
    toneClass = css.subtle
  } else if (accent) {
    toneClass = css.accent
  } else if (done) {
    toneClass = css.done
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  }

  let sizeClass = css.base

  if (xs) {
    sizeClass = css.xs
  } else if (sm) {
    sizeClass = css.sm
  } else if (md) {
    sizeClass = css.md
  } else if (lg) {
    sizeClass = css.lg
  }

  let weightClass = css.regular

  if (semibold) {
    weightClass = css.semibold
  } else if (medium) {
    weightClass = css.medium
  }

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        toneClass,
        sizeClass,
        weightClass,
        truncate && css.truncate,
        tabular && css.tabular,
        className
      )}
    >
      {children}
    </Tag>
  )
}
