import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface TimelineItemProps extends JsxProps {
  tone?: 'neutral' | 'accent' | 'done' | 'warn' | 'del'
  timestamp?: string
  dateTime?: string
  title: string
  meta?: unknown
  class?: string
}

const TONE_CLASS = {
  neutral: css.neutral,
  accent: css.accent,
  done: css.done,
  warn: css.warn,
  del: css.del
}

export function TimelineItem({
  tone = 'neutral',
  timestamp,
  dateTime,
  title,
  meta,
  class: className,
  children,
  ...rest
}: TimelineItemProps): unknown {
  return (
    <li {...rest} class={cx(css.item, className)}>
      <span class={cx(css.dot, TONE_CLASS[tone])} aria-hidden='true' />
      <div class={css.body}>
        <div class={css.head}>
          <span class={css.title}>{title}</span>
          {timestamp ? (
            <time class={css.time} datetime={dateTime}>
              {timestamp}
            </time>
          ) : null}
        </div>
        {meta ? <div class={css.meta}>{meta}</div> : null}
        {children}
      </div>
    </li>
  )
}
