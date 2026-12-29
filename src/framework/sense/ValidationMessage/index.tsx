import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ValidationMessageProps extends JsxProps {
  id?: string
  tone?: 'error' | 'warn' | 'done'
  alert?: boolean
  class?: string
}

export function ValidationMessage({
  id,
  tone = 'error',
  alert = tone === 'error',
  class: className,
  children,
  ...rest
}: ValidationMessageProps): unknown {
  const iconName =
    tone === 'done'
      ? 'check-circle'
      : tone === 'warn'
        ? 'warning'
        : 'warning-circle'

  return (
    <p
      {...rest}
      id={id}
      role={alert ? 'alert' : 'status'}
      class={cx(
        css.root,
        tone === 'warn' && css.warn,
        tone === 'done' && css.done,
        className
      )}
    >
      <Icon name={iconName} size={13} />
      <span>{children}</span>
    </p>
  )
}
