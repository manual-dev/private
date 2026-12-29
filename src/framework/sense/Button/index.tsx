import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export type ButtonVariant = 'primary' | 'accent' | 'ghost' | 'subtle' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends JsxProps {
  variant?: ButtonVariant
  size?: ButtonSize
  href?: string
  type?: 'button' | 'submit' | 'reset'
  action?: ActionFunction
  data?: Record<string, unknown>
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  leading?: unknown
  trailing?: unknown
  class?: string
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: css.primary,
  accent: css.accent,
  ghost: css.ghost,
  subtle: css.subtle,
  danger: css.danger
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: css.sm,
  md: css.md,
  lg: css.lg
}

export function Button({
  variant = 'ghost',
  size = 'md',
  href,
  type = 'button',
  action,
  data,
  disabled = false,
  loading = false,
  fullWidth = false,
  leading,
  trailing,
  class: className,
  children,
  ...rest
}: ButtonProps): unknown {
  const classes = cx(
    css.root,
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth && css.fullWidth,
    loading && css.loading,
    className
  )

  if (href) {
    return (
      <a
        {...rest}
        href={disabled ? undefined : href}
        class={classes}
        aria-disabled={disabled || loading ? 'true' : undefined}
        aria-busy={loading ? 'true' : undefined}
      >
        {leading ? <span class={css.slot}>{leading}</span> : null}
        <span class={css.label}>{children}</span>
        {trailing ? <span class={css.slot}>{trailing}</span> : null}
      </a>
    )
  }

  return (
    <button
      {...rest}
      type={action ? undefined : type}
      action={action}
      data={data}
      disabled={disabled || loading}
      aria-busy={loading ? 'true' : undefined}
      class={classes}
    >
      {loading ? <span class={css.spinner} aria-hidden='true' /> : null}
      {!loading && leading ? <span class={css.slot}>{leading}</span> : null}
      <span class={css.label}>{children}</span>
      {trailing ? <span class={css.slot}>{trailing}</span> : null}
    </button>
  )
}
