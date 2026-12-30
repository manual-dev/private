import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ValidationMessageProps extends JsxProps {
  id?: string
  error?: boolean
  warn?: boolean
  done?: boolean
  alert?: boolean
  class?: string
}

export function ValidationMessage({
  id,
  error = false,
  warn = false,
  done = false,
  alert,
  class: className,
  children,
  ...rest
}: ValidationMessageProps): unknown {
  let iconName = 'warning-circle'
  let toneClass: string | undefined

  if (done) {
    iconName = 'check-circle'
    toneClass = css.done
  } else if (warn) {
    iconName = 'warning'
    toneClass = css.warn
  } else if (error) {
    iconName = 'warning-circle'
    toneClass = undefined
  }

  const isAlert = alert ?? (!done && !warn)

  return (
    <p
      {...rest}
      id={id}
      role={isAlert ? 'alert' : 'status'}
      class={cx(css.root, toneClass, className)}
    >
      <Icon
        name={iconName}
        size={13}
      />
      <span>{children}</span>
    </p>
  )
}
