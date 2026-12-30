import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface IdentityProps extends JsxProps {
  avatar: unknown
  name: string
  meta?: string
  href?: string
  density?: 'compact' | 'default' | 'profile'
  trailing?: unknown
  class?: string
}

export function Identity({
  avatar,
  name,
  meta,
  href,
  density = 'default',
  trailing,
  class: className,
  ...rest
}: IdentityProps): unknown {
  const inner = (
    <>
      <span class={css.avatar}>{avatar}</span>
      <span class={css.copy}>
        <span class={css.name}>{name}</span>
        {meta ? <span class={css.meta}>{meta}</span> : null}
      </span>
      {trailing ? <span class={css.trailing}>{trailing}</span> : null}
    </>
  )
  const classes = cx(
    css.root,
    density === 'compact' && css.compact,
    density === 'profile' && css.profile,
    trailing ? css.withTrailing : undefined,
    className
  )

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        class={cx(classes, css.link)}
      >
        {inner}
      </a>
    )
  }

  return (
    <div
      {...rest}
      class={classes}
    >
      {inner}
    </div>
  )
}
