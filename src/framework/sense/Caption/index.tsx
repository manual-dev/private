import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CaptionProps extends JsxProps {
  as?: 'p' | 'span' | 'figcaption'
  muted?: boolean
  subtle?: boolean
  warn?: boolean
  del?: boolean
  done?: boolean
  class?: string
}

export function Caption({
  as = 'span',
  muted = false,
  subtle = false,
  warn = false,
  del = false,
  done = false,
  class: className,
  children,
  ...rest
}: CaptionProps): unknown {
  const Tag = as
  let toneClass = css.muted

  if (subtle) {
    toneClass = css.subtle
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  } else if (done) {
    toneClass = css.done
  } else if (muted) {
    toneClass = css.muted
  }

  return (
    <Tag
      {...rest}
      class={cx(css.root, toneClass, className)}
    >
      {children}
    </Tag>
  )
}
