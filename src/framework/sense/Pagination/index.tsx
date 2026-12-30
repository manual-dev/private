import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface PaginationProps extends JsxProps {
  current: number
  total: number
  hrefForPage: (page: number) => string
  ariaLabel?: string
  class?: string
}

function buildPages(current: number, total: number): number[] {
  const start = Math.max(1, current - 2)
  const end = Math.min(total, current + 2)
  const pages: number[] = []

  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }

  return pages
}

export function Pagination({
  current,
  total,
  hrefForPage,
  ariaLabel = 'Pagination',
  class: className,
  ...rest
}: PaginationProps): unknown {
  if (total <= 1) {
    return null
  }

  const pages = buildPages(current, total)

  return (
    <nav
      {...rest}
      aria-label={ariaLabel}
      class={cx(css.root, className)}
    >
      <a
        href={current > 1 ? hrefForPage(current - 1) : undefined}
        aria-disabled={current <= 1 ? 'true' : undefined}
        aria-label='Previous page'
        class={cx(css.link, current <= 1 && css.disabled)}
      >
        <Icon
          name='caret-left'
          size={14}
        />
      </a>
      {pages.map((page) => (
        <a
          key={page}
          href={hrefForPage(page)}
          aria-current={page === current ? 'page' : undefined}
          class={cx(css.link, page === current && css.active)}
        >
          {page}
        </a>
      ))}
      <a
        href={current < total ? hrefForPage(current + 1) : undefined}
        aria-disabled={current >= total ? 'true' : undefined}
        aria-label='Next page'
        class={cx(
          css.link,
          current >= total ? css.disabled : undefined
        )}
      >
        <Icon
          name='caret-right'
          size={14}
        />
      </a>
    </nav>
  )
}
