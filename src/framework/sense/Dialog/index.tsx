import { handleDialogBackdropClick } from './browser.ts'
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

export type DialogSize = 'sm' | 'md' | 'lg' | 'fullscreen-sm'

export interface DialogProps extends JsxProps {
  id: string
  labelledBy: string
  describedBy?: string
  size?: DialogSize
  open?: boolean
  closeOnBackdrop?: boolean
  class?: string
}

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: css.sm,
  md: css.md,
  lg: css.lg,
  'fullscreen-sm': css.fullscreenSm
}

export function Dialog({
  id,
  labelledBy,
  describedBy,
  size = 'md',
  open = false,
  closeOnBackdrop = true,
  class: className,
  children,
  ...rest
}: DialogProps): unknown {
  return (
    <dialog
      {...rest}
      id={id}
      open={open}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onclick={closeOnBackdrop ? handleDialogBackdropClick : undefined}
      class={cx(css.root, SIZE_CLASS[size], className)}
    >
      <div class={css.surface}>{children}</div>
    </dialog>
  )
}
