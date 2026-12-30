import * as css from './style.css'
import { cx } from '../../_internal/cx.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface TimelineItemProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  timestamp?: string
  dateTime?: string
  title: string
  meta?: unknown
  class?: string
}

export function TimelineItem({
  neutral = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  timestamp,
  dateTime,
  title,
  meta,
  class: className,
  children,
  ...rest
}: TimelineItemProps): unknown {
  let toneClass = css.neutral

  if (accent) {
    toneClass = css.accent
  } else if (done) {
    toneClass = css.done
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  } else if (neutral) {
    toneClass = css.neutral
  }

  return (
    <li
      {...rest}
      class={cx(css.item, className)}
    >
      <span
        class={cx(css.dot, toneClass)}
        aria-hidden='true'
      />
      <div class={css.body}>
        <div class={css.head}>
          <span class={css.title}>{title}</span>
          {timestamp ? (
            <time
              class={css.time}
              datetime={dateTime}
            >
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
