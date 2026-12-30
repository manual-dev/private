import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface StatusDotProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  live?: boolean
  halo?: boolean
  pulse?: boolean
  label?: string
  class?: string
}

export function StatusDot({
  neutral = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  live = false,
  halo = false,
  pulse = false,
  label,
  class: className,
  ...rest
}: StatusDotProps): unknown {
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
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      class={cx(
        css.root,
        toneClass,
        halo && css.halo,
        pulse && css.pulse,
        className
      )}
    />
  )
}
