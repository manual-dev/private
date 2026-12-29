import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LedgerProps extends JsxProps {
  as?: 'ul' | 'dl'
  class?: string
}

export function Ledger({
  as = 'ul',
  class: className,
  children,
  ...rest
}: LedgerProps): unknown {
  const Tag = as

  return (
    <Tag {...rest} class={cx(css.root, as === 'dl' && css.dl, className)}>
      {children}
    </Tag>
  )
}

export interface LedgerRowProps extends JsxProps {
  leading?: unknown
  title?: string
  meta?: unknown
  trailing?: unknown
  href?: string
  class?: string
}

export function LedgerRow({
  leading,
  title,
  meta,
  trailing,
  href,
  class: className,
  children,
  ...rest
}: LedgerRowProps): unknown {
  const content = children ?? (
    <>
      {leading ? <span class={css.leading}>{leading}</span> : null}
      <div class={css.body}>
        {title ? <div class={css.title}>{title}</div> : null}
        {meta ? <div class={css.meta}>{meta}</div> : null}
      </div>
      {trailing ? <div class={css.trailing}>{trailing}</div> : null}
    </>
  )
  const classes = cx(
    css.row,
    leading ? css.hasLead : undefined,
    trailing ? css.hasTrail : undefined,
    href ? css.rowLink : undefined,
    className
  )

  if (href) {
    return (
      <li {...rest} class={css.li}>
        <a href={href} class={classes}>
          {content}
        </a>
      </li>
    )
  }

  return (
    <li {...rest} class={cx(css.li, classes)}>
      {content}
    </li>
  )
}
