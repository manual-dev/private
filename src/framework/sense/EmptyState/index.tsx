import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface EmptyStateProps extends JsxProps {
  icon?: string
  title: string
  description?: string
  action?: unknown
  compact?: boolean
  class?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  class: className,
  ...rest
}: EmptyStateProps): unknown {
  return (
    <div
      {...rest}
      class={cx(css.root, compact && css.compact, className)}
    >
      {icon ? (
        <span
          class={css.icon}
          aria-hidden='true'
        >
          <Icon
            name={icon}
            size={compact ? 18 : 22}
          />
        </span>
      ) : null}
      <p class={css.title}>{title}</p>
      {description ? <p class={css.desc}>{description}</p> : null}
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
