import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface NavTabItem {
  label: string
  href: string
  active?: boolean
  badge?: string | number
}

export interface NavTabsProps extends JsxProps {
  ariaLabel: string
  items: readonly NavTabItem[]
  underline?: boolean
  pill?: boolean
  class?: string
}

export function NavTabs({
  ariaLabel,
  items,
  underline = false,
  pill = false,
  class: className,
  ...rest
}: NavTabsProps): unknown {
  const isPill = pill && !underline

  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      class={cx(css.root, isPill && css.pillRoot, className)}
    >
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={item.active ? 'page' : undefined}
          class={cx(css.tab, isPill && css.pillTab)}
        >
          <span>{item.label}</span>
          {item.badge !== undefined ? (
            <span class={css.badge}>{item.badge}</span>
          ) : null}
        </a>
      ))}
    </nav>
  )
}
