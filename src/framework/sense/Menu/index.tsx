import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import { handleMenuKeydown } from './browser.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export interface MenuProps extends JsxProps {
  id: string
  triggerLabel?: string
  trigger?: unknown
  ariaLabel?: string
  class?: string
}

export function Menu({
  id,
  triggerLabel,
  trigger,
  ariaLabel,
  class: className,
  children,
  ...rest
}: MenuProps): unknown {
  return (
    <span class={css.wrap}>
      {trigger ?? (
        triggerLabel ? (
          <button
            type='button'
            popovertarget={id}
            aria-haspopup='menu'
            aria-controls={id}
            class={css.trigger}
          >
            <span>{triggerLabel}</span>
            <Icon name='caret-down' size={12} />
          </button>
        ) : null
      )}
      <div
        {...rest}
        id={id}
        popover='auto'
        role='menu'
        aria-label={ariaLabel ?? triggerLabel}
        onkeydown={handleMenuKeydown}
        class={cx(css.menu, className)}
      >
        {children}
      </div>
    </span>
  )
}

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
        {icon ? <Icon name={icon} size={14} /> : null}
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
      {icon ? <Icon name={icon} size={14} /> : null}
      <span>{children}</span>
    </button>
  )
}

export function MenuSeparator(): unknown {
  return <hr role='separator' class={css.separator} />
}

export interface MenuGroupProps extends JsxProps {
  label: string
}

export function MenuGroup({ label, children }: MenuGroupProps): unknown {
  return (
    <div role='group' aria-label={label} class={css.group}>
      <span class={css.groupLabel}>{label}</span>
      {children}
    </div>
  )
}
