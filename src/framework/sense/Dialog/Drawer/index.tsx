import * as browser from './browser.ts'
import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface DrawerProps extends JsxProps {
  id: string
  labelledBy: string
  title: string
  start?: boolean
  end?: boolean
  class?: string
}

export function Drawer({
  id,
  labelledBy,
  title,
  start = false,
  end = false,
  class: className,
  children,
  ...rest
}: DrawerProps): unknown {
  const isStart = start && !end

  return (
    <dialog
      {...rest}
      id={id}
      closedby='any'
      aria-labelledby={labelledBy}
      onclick={browser.handleDrawerBackdrop}
      class={cx(css.root, isStart ? css.start : css.end, className)}
    >
      <div class={css.surface}>
        <header class={css.header}>
          <h2
            id={labelledBy}
            class={css.title}
          >
            {title}
          </h2>
          <button
            type='button'
            class={css.close}
            aria-label='Close drawer'
            onclick={browser.closeDrawer}
          >
            <Icon
              name='x'
              size={16}
            />
          </button>
        </header>
        <div class={css.body}>{children}</div>
      </div>
    </dialog>
  )
}
