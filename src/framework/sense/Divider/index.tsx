import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface DividerProps extends JsxProps {
  horizontal?: boolean
  vertical?: boolean
  hair?: boolean
  faint?: boolean
  strong?: boolean
  class?: string
}

export function Divider({
  horizontal = false,
  vertical = false,
  hair = false,
  faint = false,
  strong = false,
  class: className,
  ...rest
}: DividerProps): unknown {
  const isVertical = vertical && !horizontal
  let tone = 'hair'

  if (faint) {
    tone = 'faint'
  } else if (strong) {
    tone = 'strong'
  } else if (hair) {
    tone = 'hair'
  }

  return (
    <hr
      {...rest}
      class={cx(css.root, className)}
      data-orientation={isVertical ? 'vertical' : 'horizontal'}
      data-tone={tone}
      aria-orientation={isVertical ? 'vertical' : undefined}
    />
  )
}
