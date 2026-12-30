import { cx } from '../_internal/cx.ts'
import { handleContextMenuKeydown, openContextMenu } from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ContextMenuProps extends JsxProps {
  id: string
  ariaLabel: string
  target: unknown
  class?: string
}

export function ContextMenu({
  id,
  ariaLabel,
  target,
  class: className,
  children,
  ...rest
}: ContextMenuProps): unknown {
  return (
    <span class={css.wrap}>
      <span
        data-context-menu-id={id}
        oncontextmenu={openContextMenu}
        onkeydown={handleContextMenuKeydown}
        class={css.target}
      >
        {target}
      </span>
      <div
        {...rest}
        id={id}
        popover='auto'
        role='menu'
        aria-label={ariaLabel}
        onkeydown={handleContextMenuKeydown}
        class={cx(css.menu, className)}
      >
        {children}
      </div>
    </span>
  )
}
