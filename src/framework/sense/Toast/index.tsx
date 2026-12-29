import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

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
