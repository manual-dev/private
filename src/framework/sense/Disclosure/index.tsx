import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface DisclosureProps extends JsxProps {
  summary: string
  meta?: string
  open?: boolean
  name?: string
  danger?: boolean
  class?: string
}

export function Disclosure({
  summary,
  meta,
  open = false,
  name,
  danger = false,
  class: className,
  children,
  ...rest
}: DisclosureProps): unknown {
  return (
    <details
      {...rest}
      open={open}
      name={name}
      class={cx(css.root, danger && css.danger, className)}
    >
      <summary class={css.summary}>
        <span class={css.label}>{summary}</span>
        {meta ? <span class={css.meta}>{meta}</span> : null}
        <span
          class={css.caret}
          aria-hidden='true'
        >
          <Icon
            name='caret-right'
            size={14}
          />
        </span>
      </summary>
      <div class={css.body}>{children}</div>
    </details>
  )
}
