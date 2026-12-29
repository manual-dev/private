import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface MonoProps extends JsxProps {
  as?: 'span' | 'p' | 'div' | 'td'
  tone?: 'ink' | 'muted' | 'subtle' | 'accent'
  class?: string
}

const TONE_CLASS = {
  ink: css.ink,
  muted: css.muted,
  subtle: css.subtle,
  accent: css.accent
}

export function Mono({
  as = 'span',
  tone = 'ink',
  class: className,
  children,
  ...rest
}: MonoProps): unknown {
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
