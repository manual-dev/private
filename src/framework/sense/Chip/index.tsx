import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export interface ChipProps extends JsxProps {
  selected?: boolean
  href?: string
  action?: ActionFunction
  data?: Record<string, unknown>
  removable?: boolean
  removeLabel?: string
  class?: string
}

export function Chip({
  selected = false,
  href,
  action,
  data,
  removable = false,
  removeLabel = 'Remove',
  class: className,
  children,
  ...rest
}: ChipProps): unknown {
  const classes = cx(css.root, selected && css.selected, className)

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        aria-current={selected ? 'true' : undefined}
        class={classes}
      >
        <span>{children}</span>
        {removable ? (
          <Icon
            name='x'
            size={11}
          />
        ) : null}
      </a>
    )
  }

  return (
    <button
      {...rest}
      type={action ? undefined : 'button'}
      action={action}
      data={data}
      aria-pressed={String(selected)}
      aria-label={removable ? removeLabel : rest['aria-label']}
      class={classes}
    >
      <span>{children}</span>
      {removable ? (
        <Icon
          name='x'
          size={11}
        />
      ) : null}
    </button>
  )
}
