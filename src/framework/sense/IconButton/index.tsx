import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'
import type { IconWeight } from '../../ui/index.ts'

export type IconButtonVariant = 'subtle' | 'ghost' | 'accent' | 'primary' | 'danger'
export type IconButtonSize = 'sm' | 'md' | 'lg'

export interface IconButtonProps extends JsxProps {
  icon: string
  weight?: IconWeight
  ariaLabel: string
  title?: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  href?: string
  type?: 'button' | 'submit' | 'reset'
  action?: ActionFunction
  data?: Record<string, unknown>
  disabled?: boolean
  pressed?: boolean
  class?: string
}

const VARIANT_CLASS: Record<IconButtonVariant, string> = {
  subtle: css.subtle,
  ghost: css.ghost,
  accent: css.accent,
  primary: css.primary,
  danger: css.danger
}

const SIZE_CLASS: Record<IconButtonSize, string> = {
  sm: css.sm,
  md: css.md,
  lg: css.lg
}

const ICON_SIZE: Record<IconButtonSize, number> = {
  sm: 14,
  md: 16,
  lg: 18
}

export function IconButton({
  icon,
  weight = 'regular',
  ariaLabel,
  title,
  variant = 'subtle',
  size = 'md',
  href,
  type = 'button',
  action,
  data,
  disabled = false,
  pressed,
  class: className,
  ...rest
}: IconButtonProps): unknown {
  const classes = cx(css.root, VARIANT_CLASS[variant], SIZE_CLASS[size], className)
  const glyph = <Icon name={icon} weight={weight} size={ICON_SIZE[size]} />

  if (href) {
    return (
      <a
        {...rest}
        href={disabled ? undefined : href}
        aria-label={ariaLabel}
        title={title ?? ariaLabel}
        aria-disabled={disabled ? 'true' : undefined}
        class={classes}
      >
        {glyph}
      </a>
    )
  }

  return (
    <button
      {...rest}
      type={action ? undefined : type}
      action={action}
      data={data}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      aria-pressed={pressed === undefined ? undefined : String(pressed)}
      disabled={disabled}
      class={classes}
    >
      {glyph}
    </button>
  )
}
