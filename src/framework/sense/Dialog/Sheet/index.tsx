import * as browser from './browser.ts'
import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface SheetProps extends JsxProps {
  id: string
  labelledBy: string
  title: string
  class?: string
}

export function Sheet({
  id,
  labelledBy,
  title,
  class: className,
  children,
  ...rest
}: SheetProps): unknown {
  return (
    <dialog
      {...rest}
      id={id}
      closedby='any'
      aria-labelledby={labelledBy}
      onclick={browser.handleSheetBackdrop}
      class={cx(css.root, className)}
    >
      <div class={css.surface}>
        <div
          class={css.handle}
          aria-hidden='true'
        />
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
            aria-label='Close sheet'
            onclick={browser.closeSheet}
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
