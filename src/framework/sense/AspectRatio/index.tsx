import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type AspectValue = '1/1' | '4/3' | '16/9' | '21/9'

export interface AspectRatioProps extends JsxProps {
  ratio?: AspectValue
  radius?: 'none' | 'art' | 'media' | 'card'
  class?: string
}

export function AspectRatio({
  ratio = '16/9',
  radius = 'media',
  class: className,
  children,
  ...rest
}: AspectRatioProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, className)}
      data-ratio={ratio}
      data-radius={radius}
    >
      {children}
    </div>
  )
}
