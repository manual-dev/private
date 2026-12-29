import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import { handleDialogBackdropClick, handleDialogCloseButton } from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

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

export interface DialogHeaderProps extends JsxProps {
  titleId: string
  title: string
  description?: string
  descriptionId?: string
  closable?: boolean
  class?: string
}

export function DialogHeader({
  titleId,
  title,
  description,
  descriptionId,
  closable = true,
  class: className,
  ...rest
}: DialogHeaderProps): unknown {
  return (
    <header {...rest} class={cx(css.header, className)}>
      <div class={css.headCopy}>
        <h2 id={titleId} class={css.title}>
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} class={css.desc}>
            {description}
          </p>
        ) : null}
      </div>
      {closable ? (
        <button
          type='button'
          class={css.close}
          aria-label='Close dialog'
          onclick={handleDialogCloseButton}
        >
          <Icon name='x' size={16} />
        </button>
      ) : null}
    </header>
  )
}

export interface DialogBodyProps extends JsxProps {
  class?: string
}

export function DialogBody({
  class: className,
  children,
  ...rest
}: DialogBodyProps): unknown {
  return (
    <div {...rest} class={cx(css.body, className)}>
      {children}
    </div>
  )
}

export interface DialogFooterProps extends JsxProps {
  align?: 'start' | 'end' | 'between'
  class?: string
}

export function DialogFooter({
  align = 'end',
  class: className,
  children,
  ...rest
}: DialogFooterProps): unknown {
  return (
    <footer
      {...rest}
      class={cx(
        css.footer,
        align === 'start' && css.footStart,
        align === 'between' && css.footBetween,
        className
      )}
    >
      {children}
    </footer>
  )
}
