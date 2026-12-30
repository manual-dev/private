import * as browser from './browser.ts'
import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { DialogBody } from './Body/index.tsx'
export { DialogFooter } from './Footer/index.tsx'
export { DialogHeader } from './Header/index.tsx'
export { AlertDialog } from './Alert/index.tsx'
export { Drawer } from './Drawer/index.tsx'
export { Sheet } from './Sheet/index.tsx'

export type { DialogBodyProps } from './Body/index.tsx'
export type { DialogFooterProps } from './Footer/index.tsx'
export type { DialogHeaderProps } from './Header/index.tsx'
export type { AlertDialogProps } from './Alert/index.tsx'
export type { DrawerProps } from './Drawer/index.tsx'
export type { SheetProps } from './Sheet/index.tsx'

export interface DialogProps extends JsxProps {
  id: string
  labelledBy: string
  describedBy?: string
  sm?: boolean
  md?: boolean
  lg?: boolean
  fullscreenSm?: boolean
  open?: boolean
  closeOnBackdrop?: boolean
  class?: string
}

export function Dialog({
  id,
  labelledBy,
  describedBy,
  sm = false,
  md = false,
  lg = false,
  fullscreenSm = false,
  open = false,
  closeOnBackdrop = true,
  class: className,
  children,
  ...rest
}: DialogProps): unknown {
  let sizeClass = css.md

  if (sm) {
    sizeClass = css.sm
  } else if (lg) {
    sizeClass = css.lg
  } else if (fullscreenSm) {
    sizeClass = css.fullscreenSm
  } else if (md) {
    sizeClass = css.md
  }

  return (
    <dialog
      {...rest}
      id={id}
      open={open}
      closedby={closeOnBackdrop ? 'any' : 'closerequest'}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onclick={
        closeOnBackdrop
          ? browser.handleDialogBackdropClick
          : undefined
      }
      class={cx(css.root, sizeClass, className)}
    >
      <div class={css.surface}>{children}</div>
    </dialog>
  )
}
