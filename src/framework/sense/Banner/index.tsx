import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface BannerProps extends JsxProps {
  neutral?: boolean
  accent?: boolean
  warn?: boolean
  del?: boolean
  icon?: string
  action?: unknown
  class?: string
}

export function Banner({
  neutral = false,
  accent = false,
  warn = false,
  del = false,
  icon = 'info',
  action,
  class: className,
  children,
  ...rest
}: BannerProps): unknown {
  let toneClass: string | undefined

  if (accent) {
    toneClass = css.accent
  } else if (warn) {
    toneClass = css.warn
  } else if (del) {
    toneClass = css.del
  } else if (neutral) {
    toneClass = undefined
  }

  return (
    <div
      {...rest}
      role={del ? 'alert' : 'status'}
      class={cx(css.root, toneClass, className)}
    >
      <span
        class={css.icon}
        aria-hidden='true'
      >
        <Icon
          name={icon}
          size={15}
        />
      </span>
      <div class={css.copy}>{children}</div>
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
