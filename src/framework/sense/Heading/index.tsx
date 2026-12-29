import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type HeadingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'metric'
export type HeadingTone = 'ink' | 'muted' | 'accent'

export interface HeadingProps extends JsxProps {
  as?: HeadingLevel
  size?: HeadingSize
  tone?: HeadingTone
  serif?: boolean
  balance?: boolean
  class?: string
}

const SIZE_CLASS: Record<HeadingSize, string> = {
  xs: css.xs,
  sm: css.sm,
  md: css.md,
  lg: css.lg,
  xl: css.xl,
  '2xl': css.xxl,
  metric: css.metric
}

const TONE_CLASS: Record<HeadingTone, string> = {
  ink: css.ink,
  muted: css.muted,
  accent: css.accent
}

export function Heading({
  as = 'h2',
  size = 'lg',
  tone = 'ink',
  serif = false,
  balance = true,
  class: className,
  children,
  ...rest
}: HeadingProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        SIZE_CLASS[size],
        TONE_CLASS[tone],
        serif && css.serif,
        balance && css.balance,
        className
      )}
    >
      {children}
    </Tag>
  )
}
