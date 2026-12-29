import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface ToastViewportProps extends JsxProps {
  id?: string
  class?: string
}

export function ToastViewport({
  id = 'sense-toast-viewport',
  class: className,
  ...rest
}: ToastViewportProps): unknown {
  return (
    <div
      {...rest}
      id={id}
      aria-label='Notifications'
      class={cx(css.viewport, className)}
    />
  )
}
