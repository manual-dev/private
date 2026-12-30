import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TagProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  class?: string
}

export function Tag({
  neutral = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  class: className,
  children,
  ...rest
}: TagProps): unknown {
  let toneClass = css.neutral

  if (accent) {
    toneClass = css.accent
  } else if (done) {
    toneClass = css.done
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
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
