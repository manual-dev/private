import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CaptionProps extends JsxProps {
  as?: 'p' | 'span' | 'figcaption'
  tone?: 'muted' | 'subtle' | 'warn' | 'del' | 'done'
  class?: string
}

const TONE_CLASS = {
  muted: css.muted,
  subtle: css.subtle,
  warn: css.warn,
  del: css.del,
  done: css.done
}

export function Caption({
  as = 'span',
  tone = 'muted',
  class: className,
  children,
  ...rest
}: CaptionProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(css.root, TONE_CLASS[tone], className)}
    >
      {children}
    </Tag>
  )
}
