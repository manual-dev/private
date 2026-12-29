import { cx } from '../_internal/cx.ts'
import { Form as RuntimeForm } from '../../ui/index.ts'
import * as css from './style.css'

import type { ActionFunction, JsxProps } from '../../jsx.ts'

export interface FormProps extends JsxProps {
  action?: string | ActionFunction
  method?: string
  gap?: 'sm' | 'md' | 'lg'
  error?: string
  actions?: unknown
  class?: string
}

const GAP_CLASS = {
  sm: css.sm,
  md: css.md,
  lg: css.lg
}

export function Form({
  action,
  method,
  gap = 'md',
  error,
  actions,
  class: className,
  children,
  ...rest
}: FormProps): unknown {
  return (
    <RuntimeForm
      {...rest}
      action={action}
      method={method}
      class={cx(css.root, GAP_CLASS[gap], className)}
    >
      {error ? (
        <div class={css.error} role='alert'>
          {error}
        </div>
      ) : null}
      {children}
      {actions ? <div class={css.actions}>{actions}</div> : null}
    </RuntimeForm>
  )
}
