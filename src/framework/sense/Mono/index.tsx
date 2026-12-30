import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface MonoProps extends JsxProps {
  as?: 'span' | 'p' | 'div' | 'td'
  muted?: boolean
  subtle?: boolean
  accent?: boolean
  class?: string
}

export function Mono({
  as = 'span',
  muted = false,
  subtle = false,
  accent = false,
  class: className,
  children,
  ...rest
}: MonoProps): unknown {
  const Tag = as
  let toneClass = css.ink

  if (muted) {
    toneClass = css.muted
  } else if (subtle) {
    toneClass = css.subtle
  } else if (accent) {
    toneClass = css.accent
  }

  return (
    <Tag
      {...rest}
      class={cx(css.root, toneClass, className)}
    >
      {children}
    </Tag>
  )
}
