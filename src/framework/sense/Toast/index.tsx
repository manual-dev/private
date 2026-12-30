import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { ToastViewport } from './Viewport/index.tsx'
export type { ToastViewportProps } from './Viewport/index.tsx'

export interface ToastProps extends JsxProps {
  neutral?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  class?: string
}

export function Toast({
  neutral = false,
  done = false,
  warn = false,
  del = false,
  class: className,
  children,
  ...rest
}: ToastProps): unknown {
  let tone = 'neutral'

  if (done) {
    tone = 'done'
  } else if (warn) {
    tone = 'warn'
  } else if (del) {
    tone = 'del'
  } else if (neutral) {
    tone = 'neutral'
  }

  return (
    <div
      {...rest}
      data-sense-toast={tone}
      role={del ? 'alert' : 'status'}
      aria-live={del ? 'assertive' : 'polite'}
      class={cx(css.toast, className)}
    >
      {children}
    </div>
  )
}
