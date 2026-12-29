import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InlineStatusProps extends JsxProps {
  tone?: 'neutral' | 'accent' | 'done' | 'warn' | 'del' | 'live'
  label: string
  live?: boolean
  class?: string
}

const TONE_CLASS = {
  neutral: css.neutral,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del,
  live: css.live
}

export function InlineStatus({
  tone = 'neutral',
  label,
  live = true,
  class: className,
  ...rest
}: InlineStatusProps): unknown {
  return (
    <span
      {...rest}
      role={live ? (tone === 'del' ? 'alert' : 'status') : undefined}
      aria-live={live ? (tone === 'del' ? 'assertive' : 'polite') : undefined}
      class={cx(css.root, TONE_CLASS[tone], className)}
    >
      <span class={css.dot} aria-hidden='true' />
      <span>{label}</span>
    </span>
  )
}
