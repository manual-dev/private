import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SectionHeadProps extends JsxProps {
  title: string
  titleId?: string
  description?: string
  as?: 'h2' | 'h3' | 'h4'
  action?: unknown
  class?: string
}

export function SectionHead({
  title,
  titleId,
  description,
  as = 'h2',
  action,
  class: className,
  ...rest
}: SectionHeadProps): unknown {
  const Tag = as

  return (
    <div
      {...rest}
      class={cx(css.root, className)}
    >
      <div class={css.copy}>
        <Tag
          id={titleId}
          class={css.title}
        >
          {title}
        </Tag>
        {description ? <p class={css.desc}>{description}</p> : null}
      </div>
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
