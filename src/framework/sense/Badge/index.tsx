import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type BadgeTone = 'neutral' | 'accent' | 'done' | 'warn' | 'del' | 'live'

export interface BadgeProps extends JsxProps {
  tone?: BadgeTone
  class?: string
}

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: css.neutral,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del,
  live: css.live
}

export function Badge({
  tone = 'neutral',
  class: className,
  children,
  ...rest
}: BadgeProps): unknown {
  return (
    <span {...rest} class={cx(css.root, TONE_CLASS[tone], className)}>
      {children}
    </span>
  )
}
