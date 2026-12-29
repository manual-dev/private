import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface BannerProps extends JsxProps {
  tone?: 'neutral' | 'accent' | 'warn' | 'del'
  icon?: string
  action?: unknown
  class?: string
}

export function Banner({
  tone = 'neutral',
  icon = 'info',
  action,
  class: className,
  children,
  ...rest
}: BannerProps): unknown {
  return (
    <div
      {...rest}
      role={tone === 'del' ? 'alert' : 'status'}
      class={cx(
        css.root,
        tone === 'accent' && css.accent,
        tone === 'warn' && css.warn,
        tone === 'del' && css.del,
        className
      )}
    >
      <span class={css.icon} aria-hidden='true'>
        <Icon name={icon} size={15} />
      </span>
      <div class={css.copy}>{children}</div>
      {action ? <div class={css.action}>{action}</div> : null}
    </div>
  )
}
