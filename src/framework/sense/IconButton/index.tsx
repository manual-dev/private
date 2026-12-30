import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'
import type { IconWeight } from '../../ui/index.ts'

export interface IconButtonProps extends JsxProps {
  icon: string
  weight?: IconWeight
  ariaLabel: string
  title?: string
  subtle?: boolean
  ghost?: boolean
  accent?: boolean
  primary?: boolean
  danger?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  href?: string
  type?: 'button' | 'submit' | 'reset'
  action?: ActionFunction
  data?: Record<string, unknown>
  disabled?: boolean
  pressed?: boolean
  class?: string
}

export function IconButton({
  icon,
  weight = 'regular',
  ariaLabel,
  title,
  subtle = false,
  ghost = false,
  accent = false,
  primary = false,
  danger = false,
  sm = false,
  md = false,
  lg = false,
  href,
  type = 'button',
  action,
  data,
  disabled = false,
  pressed,
  class: className,
  ...rest
}: IconButtonProps): unknown {
  let variantClass = css.subtle

  if (primary) {
    variantClass = css.primary
  } else if (accent) {
    variantClass = css.accent
  } else if (ghost) {
    variantClass = css.ghost
  } else if (danger) {
    variantClass = css.danger
  } else if (subtle) {
    variantClass = css.subtle
  }

  let sizeClass = css.md
  let iconSize = 16

  if (sm) {
    sizeClass = css.sm
    iconSize = 14
  } else if (lg) {
    sizeClass = css.lg
    iconSize = 18
  } else if (md) {
    sizeClass = css.md
    iconSize = 16
  }

  const classes = cx(css.root, variantClass, sizeClass, className)
  const glyph = (
    <Icon
      name={icon}
      weight={weight}
      size={iconSize}
    />
  )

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
      aria-pressed={
        pressed === undefined ? undefined : String(pressed)
      }
      disabled={disabled}
      class={classes}
    >
      {glyph}
    </button>
  )
}
