import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface NoticeProps extends JsxProps {
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  title?: string
  alert?: boolean
  action?: unknown
  class?: string
}

export function Notice({
  accent = false,
  done = false,
  warn = false,
  del = false,
  title,
  alert,
  action,
  class: className,
  children,
  ...rest
}: NoticeProps): unknown {
  let toneClass = css.accent
  let iconName = 'info'

  if (done) {
    toneClass = css.done
    iconName = 'check-circle'
  } else if (warn) {
    toneClass = css.warn
    iconName = 'warning'
  } else if (del) {
    toneClass = css.del
    iconName = 'warning-circle'
  } else if (accent) {
    toneClass = css.accent
    iconName = 'info'
  }

  const isAlert = alert ?? del

  return (
    <div
      {...rest}
      role={isAlert ? 'alert' : 'status'}
      aria-live={isAlert ? 'assertive' : 'polite'}
      aria-atomic='true'
      class={cx(
        css.root,
        toneClass,
        action ? css.withAction : undefined,
        className
      )}
    >
      <span
        class={css.icon}
        aria-hidden='true'
      >
        <Icon
          name={iconName}
          size={16}
        />
      </span>
      <div class={css.body}>
        {title ? <p class={css.title}>{title}</p> : null}
        {children ? <div class={css.copy}>{children}</div> : null}
      </div>
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
