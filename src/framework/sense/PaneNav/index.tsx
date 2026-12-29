import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface PaneNavProps extends JsxProps {
  ariaLabel: string
  class?: string
}

export function PaneNav({
  ariaLabel,
  class: className,
  children,
  ...rest
}: PaneNavProps): unknown {
  return (
    <nav {...rest} aria-label={ariaLabel} class={cx(css.root, className)}>
      {children}
    </nav>
  )
}

export interface NavGroupProps extends JsxProps {
  label?: string
  class?: string
}

export function NavGroup({
  label,
  class: className,
  children,
  ...rest
}: NavGroupProps): unknown {
  return (
    <div {...rest} class={cx(css.group, className)}>
      {label ? <span class={css.groupLabel}>{label}</span> : null}
      <div class={css.groupItems}>{children}</div>
    </div>
  )
}

export interface NavItemProps extends JsxProps {
  href: string
  icon?: string
  count?: string | number
  active?: boolean
  class?: string
}

export function NavItem({
  href,
  icon,
  count,
  active = false,
  class: className,
  children,
  ...rest
}: NavItemProps): unknown {
  return (
    <a
      {...rest}
      href={href}
      aria-current={active ? 'page' : undefined}
      class={cx(
        css.item,
        icon ? css.hasIcon : undefined,
        count !== undefined ? css.hasCount : undefined,
        active && css.active,
        className
      )}
    >
      {icon ? (
        <span class={css.icon} aria-hidden='true'>
          <Icon name={icon} size={15} />
        </span>
      ) : null}
      <span class={css.label}>{children}</span>
      {count !== undefined ? <span class={css.count}>{count}</span> : null}
    </a>
  )
}
