import { cx } from '../_internal/cx.ts'
import { handleToggleClick } from './browser.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export interface ToggleButtonProps extends JsxProps {
  pressed?: boolean
  size?: 'sm' | 'md'
  action?: ActionFunction
  data?: Record<string, unknown>
  disabled?: boolean
  ariaLabel?: string
  class?: string
}

export function ToggleButton({
  pressed = false,
  size = 'md',
  action,
  data,
  disabled = false,
  ariaLabel,
  class: className,
  children,
  ...rest
}: ToggleButtonProps): unknown {
  return (
    <button
      {...rest}
      type={action ? undefined : 'button'}
      action={action}
      data={data}
      aria-pressed={String(pressed)}
      aria-label={ariaLabel}
      disabled={disabled}
      onclick={action ? undefined : handleToggleClick}
      class={cx(css.root, size === 'sm' && css.sm, className)}
    >
      {children}
    </button>
  )
}
