import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface EyebrowProps extends JsxProps {
  as?: 'p' | 'span' | 'div' | 'h2' | 'h3'
  muted?: boolean
  accent?: boolean
  subtle?: boolean
  class?: string
}

export function Eyebrow({
  as = 'p',
  muted = false,
  accent = false,
  subtle = false,
  class: className,
  children,
  ...rest
}: EyebrowProps): unknown {
  const Tag = as
  let toneClass: string | undefined

  if (accent) {
    toneClass = css.accent
  } else if (subtle) {
    toneClass = css.subtle
  } else if (muted) {
    toneClass = undefined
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
