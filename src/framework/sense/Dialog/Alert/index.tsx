import * as browser from './browser.ts'
import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface AlertDialogProps extends JsxProps {
  id: string
  labelledBy: string
  describedBy: string
  title: string
  description: string
  danger?: boolean
  warn?: boolean
  cancelLabel?: string
  confirmAction?: unknown
  class?: string
}

export function AlertDialog({
  id,
  labelledBy,
  describedBy,
  title,
  description,
  danger = false,
  warn = false,
  cancelLabel = 'Cancel',
  confirmAction,
  class: className,
  ...rest
}: AlertDialogProps): unknown {
  const isWarn = warn && !danger

  return (
    <dialog
      {...rest}
      id={id}
      role='alertdialog'
      closedby='none'
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      oncancel={browser.blockAlertEscape}
      class={cx(css.root, className)}
    >
      <div class={css.surface}>
        <div class={css.head}>
          <span
            class={cx(css.icon, isWarn && css.warn)}
            aria-hidden='true'
          >
            <Icon
              name={isWarn ? 'warning' : 'warning-circle'}
              size={20}
            />
          </span>
          <div class={css.copy}>
            <h2
              id={labelledBy}
              class={css.title}
            >
              {title}
            </h2>
            <p
              id={describedBy}
              class={css.desc}
            >
              {description}
            </p>
          </div>
        </div>
        <footer class={css.footer}>
          <button
            type='button'
            class={css.cancel}
            autofocus
            onclick={browser.closeAlertDialog}
          >
            {cancelLabel}
          </button>
          {confirmAction}
        </footer>
      </div>
    </dialog>
  )
}
