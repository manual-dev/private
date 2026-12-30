import * as browser from './browser.ts'
import * as css from './style.css'
import { Icon } from '../../ui/index.ts'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { MenuGroup } from './Group/index.tsx'
export { MenuItem } from './Item/index.tsx'
export { MenuSeparator } from './Separator/index.tsx'

export type { MenuGroupProps } from './Group/index.tsx'
export type { MenuItemProps } from './Item/index.tsx'

export interface MenuProps extends JsxProps {
  id: string
  triggerLabel?: string
  trigger?: unknown
  ariaLabel?: string
  /** Anchor above the trigger. */
  top?: boolean
  /** Anchor below the trigger (default). */
  bottom?: boolean
  /** Align inline-start edge with trigger (default). */
  start?: boolean
  /** Align inline-end edge with trigger. */
  end?: boolean
  class?: string
}

export function Menu({
  id,
  triggerLabel,
  trigger,
  ariaLabel,
  top = false,
  bottom = false,
  start = false,
  end = false,
  class: className,
  children,
  ...rest
}: MenuProps): unknown {
  const isTop = top && !bottom
  const isEnd = end && !start

  return (
    <span class={css.wrap}>
      {trigger ??
        (triggerLabel ? (
          <button
            type='button'
            popovertarget={id}
            aria-haspopup='menu'
            aria-controls={id}
            class={css.trigger}
          >
            <span>{triggerLabel}</span>
            <Icon
              name='caret-down'
              size={12}
            />
          </button>
        ) : null)}
      <div
        {...rest}
        id={id}
        popover='auto'
        role='menu'
        aria-label={ariaLabel ?? triggerLabel}
        onkeydown={browser.handleMenuKeydown}
        class={cx(
          css.menu,
          isTop ? css.top : css.bottom,
          isEnd ? css.end : css.start,
          className
        )}
      >
        {children}
      </div>
    </span>
  )
}
