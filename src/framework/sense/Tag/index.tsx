import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type TagTone = 'neutral' | 'accent' | 'done' | 'warn' | 'del'

export interface TagProps extends JsxProps {
  tone?: TagTone
  class?: string
}

const TONE_CLASS: Record<TagTone, string> = {
  neutral: css.neutral,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del
}

export function Tag({
  tone = 'neutral',
  class: className,
  children,
  ...rest
}: TagProps): unknown {
  return (
    <span {...rest} class={cx(css.root, TONE_CLASS[tone], className)}>
      {children}
    </span>
  )
}
