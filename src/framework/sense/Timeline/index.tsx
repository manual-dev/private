import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TimelineProps extends JsxProps {
  class?: string
}

export function Timeline({
  class: className,
  children,
  ...rest
}: TimelineProps): unknown {
  return (
    <ol {...rest} class={cx(css.root, className)}>
      {children}
    </ol>
  )
}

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
