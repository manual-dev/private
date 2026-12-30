import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface BadgeProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  live?: boolean
  class?: string
}

export function Badge({
  neutral = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  live = false,
  class: className,
  children,
  ...rest
}: BadgeProps): unknown {
  let toneClass = css.neutral

  if (accent) {
    toneClass = css.accent
  } else if (done) {
    toneClass = css.done
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  } else if (live) {
    toneClass = css.live
  } else if (neutral) {
    toneClass = css.neutral
  }

  return (
    <span
      {...rest}
      class={cx(css.root, toneClass, className)}
    >
      {children}
    </span>
  )
}
