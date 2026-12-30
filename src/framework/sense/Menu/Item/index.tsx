import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'

import type { ActionFunction, JsxProps } from '../../../jsx.ts'

export interface MenuItemProps extends JsxProps {
  icon?: string
  href?: string
  action?: ActionFunction
  data?: Record<string, unknown>
  danger?: boolean
  disabled?: boolean
  class?: string
}

export function MenuItem({
  icon,
  href,
  action,
  data,
  danger = false,
  disabled = false,
  class: className,
  children,
  ...rest
}: MenuItemProps): unknown {
  const classes = cx(css.item, danger && css.danger, className)

  if (href) {
    return (
      <a
        {...rest}
        role='menuitem'
        href={disabled ? undefined : href}
        aria-disabled={disabled ? 'true' : undefined}
        class={classes}
      >
        {icon ? (
          <Icon
            name={icon}
            size={14}
          />
        ) : null}
        <span>{children}</span>
      </a>
    )
  }

  return (
    <button
      {...rest}
      type={action ? undefined : 'button'}
      role='menuitem'
      action={action}
      data={data}
      disabled={disabled}
      class={classes}
    >
      {icon ? (
        <Icon
          name={icon}
          size={14}
        />
      ) : null}
      <span>{children}</span>
    </button>
  )
}
