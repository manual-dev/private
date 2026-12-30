import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface NavItemProps extends JsxProps {
  href: string
  icon?: string
  count?: string | number
  badge?: unknown
  active?: boolean
  class?: string
}

export function NavItem({
  href,
  icon,
  count,
  badge,
  active = false,
  class: className,
  children,
  ...rest
}: NavItemProps): unknown {
  const hasTrailing = count !== undefined || Boolean(badge)

  return (
    <a
      {...rest}
      href={href}
      aria-current={active ? 'page' : undefined}
      class={cx(
        css.item,
        icon ? css.hasIcon : undefined,
        hasTrailing ? css.hasCount : undefined,
        active && css.active,
        className
      )}
    >
      {icon ? (
        <span
          class={css.icon}
          aria-hidden='true'
        >
          <Icon
            name={icon}
            size={15}
          />
        </span>
      ) : null}
      <span class={css.label}>{children}</span>
      {hasTrailing
        ? (badge ?? <span class={css.count}>{count}</span>)
        : null}
    </a>
  )
}
