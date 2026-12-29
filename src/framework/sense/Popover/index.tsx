import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface PopoverProps extends JsxProps {
  id: string
  triggerLabel?: string
  trigger?: unknown
  mode?: 'auto' | 'manual'
  class?: string
}

export function Popover({
  id,
  triggerLabel,
  trigger,
  mode = 'auto',
  class: className,
  children,
  ...rest
}: PopoverProps): unknown {
  return (
    <span class={css.wrap}>
      {trigger ?? (
        triggerLabel ? (
          <button
            type='button'
            popovertarget={id}
            class={css.trigger}
          >
            {triggerLabel}
          </button>
        ) : null
      )}
      <div
        {...rest}
        id={id}
        popover={mode}
        class={cx(css.panel, className)}
      >
        {children}
      </div>
    </span>
  )
}
