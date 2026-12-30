import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TileProps extends JsxProps {
  href: string
  title: string
  description?: string
  meta?: string
  icon?: string
  class?: string
}

export function Tile({
  href,
  title,
  description,
  meta,
  icon,
  class: className,
  ...rest
}: TileProps): unknown {
  return (
    <a
      {...rest}
      href={href}
      class={cx(css.root, className)}
    >
      {icon ? (
        <span
          class={css.icon}
          aria-hidden='true'
        >
          <Icon
            name={icon}
            size={18}
          />
        </span>
      ) : null}
      <span class={css.copy}>
        <span class={css.title}>{title}</span>
        {description ? (
          <span class={css.desc}>{description}</span>
        ) : null}
        {meta ? <span class={css.meta}>{meta}</span> : null}
      </span>
      <span
        class={css.caret}
        aria-hidden='true'
      >
        <Icon
          name='caret-right'
          size={15}
        />
      </span>
    </a>
  )
}
