import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { ToastViewport } from './Viewport/index.tsx'
export type { ToastViewportProps } from './Viewport/index.tsx'

export interface ToastProps extends JsxProps {
  tone?: 'neutral' | 'done' | 'warn' | 'del'
  class?: string
}

export function Toast({
  tone = 'neutral',
  class: className,
  children,
  ...rest
}: ToastProps): unknown {
  return (
    <div
      {...rest}
      data-sense-toast={tone}
      role={tone === 'del' ? 'alert' : 'status'}
      aria-live={tone === 'del' ? 'assertive' : 'polite'}
      class={cx(css.toast, className)}
    >
      {children}
    </div>
  )
}
