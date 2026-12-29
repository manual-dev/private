import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface EyebrowProps extends JsxProps {
  as?: 'p' | 'span' | 'div' | 'h2' | 'h3'
  tone?: 'muted' | 'accent' | 'subtle'
  class?: string
}

export function Eyebrow({
  as = 'p',
  tone = 'muted',
  class: className,
  children,
  ...rest
}: EyebrowProps): unknown {
  const Tag = as

  return (
    <Tag
      {...rest}
      class={cx(
        css.root,
        tone === 'accent' && css.accent,
        tone === 'subtle' && css.subtle,
        className
      )}
    >
      {children}
    </Tag>
  )
}
