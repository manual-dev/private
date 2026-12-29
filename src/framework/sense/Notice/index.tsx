import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type NoticeTone = 'accent' | 'done' | 'warn' | 'del'

export interface NoticeProps extends JsxProps {
  tone?: NoticeTone
  title?: string
  alert?: boolean
  action?: unknown
  class?: string
}

const ICONS: Record<NoticeTone, string> = {
  accent: 'info',
  done: 'check-circle',
  warn: 'warning',
  del: 'warning-circle'
}

const TONE_CLASS: Record<NoticeTone, string> = {
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del
}

export function Notice({
  tone = 'accent',
  title,
  alert = tone === 'del',
  action,
  class: className,
  children,
  ...rest
}: NoticeProps): unknown {
  return (
    <div
      {...rest}
      role={alert ? 'alert' : 'status'}
      aria-live={alert ? 'assertive' : 'polite'}
      aria-atomic='true'
      class={cx(css.root, TONE_CLASS[tone], action ? css.withAction : undefined, className)}
    >
      <span class={css.icon} aria-hidden='true'>
        <Icon name={ICONS[tone]} size={16} />
      </span>
      <div class={css.body}>
        {title ? <p class={css.title}>{title}</p> : null}
        {children ? <div class={css.copy}>{children}</div> : null}
      </div>
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
