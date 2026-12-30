import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InlineStatusProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  live?: boolean
  label: string
  announce?: boolean
  class?: string
}

export function InlineStatus({
  neutral = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  live = false,
  label,
  announce = true,
  class: className,
  ...rest
}: InlineStatusProps): unknown {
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
      role={announce ? (del ? 'alert' : 'status') : undefined}
      aria-live={announce ? (del ? 'assertive' : 'polite') : undefined}
      class={cx(css.root, toneClass, className)}
    >
      <span class={css.dot} aria-hidden='true' />
      <span>{label}</span>
    </span>
  )
}
