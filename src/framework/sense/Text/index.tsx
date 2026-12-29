import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type TextTone =
  'ink' | 'muted' | 'subtle' | 'accent' | 'done' | 'warn' | 'del'
export type TextSize = 'xs' | 'sm' | 'base' | 'md' | 'lg'
export type TextElement = 'p' | 'span' | 'div'

export interface TextProps extends JsxProps {
  as?: TextElement
  tone?: TextTone
  size?: TextSize
  weight?: 'regular' | 'medium' | 'semibold'
  truncate?: boolean
  tabular?: boolean
  class?: string
}

const TONE_CLASS: Record<TextTone, string> = {
  ink: css.ink,
  muted: css.muted,
  subtle: css.subtle,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del
}

const SIZE_CLASS: Record<TextSize, string> = {
  xs: css.xs,
  sm: css.sm,
  base: css.base,
  md: css.md,
  lg: css.lg
}

const WEIGHT_CLASS = {
  regular: css.regular,
  medium: css.medium,
  semibold: css.semibold
}

export function Text({
  as = 'p',
  tone = 'ink',
  size = 'base',
  weight = 'regular',
  truncate = false,
  tabular = false,
  class: className,
  children,
  ...rest
}: TextProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        TONE_CLASS[tone],
        SIZE_CLASS[size],
        WEIGHT_CLASS[weight],
        truncate && css.truncate,
        tabular && css.tabular,
        className
      )}
    >
      {children}
    </Tag>
  )
}
