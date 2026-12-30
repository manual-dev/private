import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export interface ButtonProps extends JsxProps {
  primary?: boolean
  accent?: boolean
  ghost?: boolean
  subtle?: boolean
  danger?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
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

export function Button({
  primary = false,
  accent = false,
  ghost = false,
  subtle = false,
  danger = false,
  sm = false,
  md = false,
  lg = false,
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
  let variantClass = css.ghost

  if (primary) {
    variantClass = css.primary
  } else if (accent) {
    variantClass = css.accent
  } else if (subtle) {
    variantClass = css.subtle
  } else if (danger) {
    variantClass = css.danger
  } else if (ghost) {
    variantClass = css.ghost
  }

  let sizeClass = css.md

  if (sm) {
    sizeClass = css.sm
  } else if (lg) {
    sizeClass = css.lg
  } else if (md) {
    sizeClass = css.md
  }

  const classes = cx(
    css.root,
    variantClass,
    sizeClass,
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
      {loading ? (
        <span
          class={css.spinner}
          aria-hidden='true'
        />
      ) : null}
      {!loading && leading ? (
        <span class={css.slot}>{leading}</span>
      ) : null}
      <span class={css.label}>{children}</span>
      {trailing ? <span class={css.slot}>{trailing}</span> : null}
    </button>
  )
}
