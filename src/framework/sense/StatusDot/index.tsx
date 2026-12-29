import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type StatusDotTone = 'neutral' | 'accent' | 'done' | 'warn' | 'del' | 'live'

export interface StatusDotProps extends JsxProps {
  tone?: StatusDotTone
  halo?: boolean
  pulse?: boolean
  label?: string
  class?: string
}

const TONE_CLASS: Record<StatusDotTone, string> = {
  neutral: css.neutral,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del,
  live: css.live
}

export function StatusDot({
  tone = 'neutral',
  halo = false,
  pulse = false,
  label,
  class: className,
  ...rest
}: StatusDotProps): unknown {
  return (
    <span
      {...rest}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      class={cx(
        css.root,
        TONE_CLASS[tone],
        halo && css.halo,
        pulse && css.pulse,
        className
      )}
    />
  )
}
