import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbProps extends JsxProps {
  items: readonly BreadcrumbItem[]
  ariaLabel?: string
  class?: string
}

export function Breadcrumb({
  items,
  ariaLabel = 'Breadcrumb',
  class: className,
  ...rest
}: BreadcrumbProps): unknown {
  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      class={cx(css.root, className)}
    >
      <ol class={css.list}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1

          return (
            <li
              key={`${item.label}-${idx}`}
              class={css.item}
            >
              {idx > 0 ? (
                <span
                  class={css.sep}
                  aria-hidden='true'
                >
                  <Icon
                    name='caret-right'
                    size={11}
                  />
                </span>
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  class={css.current}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  class={css.link}
                >
                  {item.label}
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
