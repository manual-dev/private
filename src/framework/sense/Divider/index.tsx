import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface DividerProps extends JsxProps {
  orientation?: 'horizontal' | 'vertical'
  tone?: 'hair' | 'faint' | 'strong'
  class?: string
}

export function Divider({
  orientation = 'horizontal',
  tone = 'hair',
  class: className,
  ...rest
}: DividerProps): unknown {
  return (
    <hr
      {...rest}
      class={cx(css.root, className)}
      data-orientation={orientation}
      data-tone={tone}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
    />
  )
}
