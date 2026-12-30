import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface PopoverProps extends JsxProps {
  id: string
  triggerLabel?: string
  trigger?: unknown
  /** Use popover="manual" instead of light-dismiss popover="auto". */
  manual?: boolean
  /** Anchor above the trigger. */
  top?: boolean
  /** Anchor below the trigger (default). */
  bottom?: boolean
  /** Align inline-start edge with trigger. */
  start?: boolean
  /** Align inline-end edge with trigger. */
  end?: boolean
  /** Remove default inner padding for custom layouts. */
  flush?: boolean
  class?: string
}

export function Popover({
  id,
  triggerLabel,
  trigger,
  manual = false,
  top = false,
  bottom = false,
  start = false,
  end = false,
  flush = false,
  class: className,
  children,
  ...rest
}: PopoverProps): unknown {
  const mode = manual ? 'manual' : 'auto'
  const isTop = top && !bottom
  const isEnd = end && !start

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
        class={cx(
          css.panel,
          isTop ? css.top : css.bottom,
          isEnd ? css.end : css.start,
          flush && css.flush,
          className
        )}
      >
        {children}
      </div>
    </span>
  )
}
