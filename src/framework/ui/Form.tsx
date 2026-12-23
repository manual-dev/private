import { getContext } from '../context.ts'

import type { ActionFunction, JsxProps } from '../jsx.ts'

export interface FormProps extends JsxProps {
  action?: string | ActionFunction
  method?: string
}

export function Form({
  action,
  method,
  children,
  ...rest
}: FormProps): unknown {
  if (typeof action !== 'function') {
    return (
      <form
        action={action}
        method={method}
        {...rest}
      >
        {children}
      </form>
    )
  }

  const registered = action.__actionUrl

  if (!registered) {
    throw new TypeError(
      `Form action "${action.name || '(anonymous)'}" must be exported from a colocated api.ts file.`
    )
  }

  const context = getContext()
  const csrfToken = (context.csrfToken ??= Bun.CSRF.generate())

  return (
    <form
      {...rest}
      action={registered}
      method={method ?? 'post'}
    >
      <input
        type='hidden'
        name='_dforum_client'
        value='1'
        disabled
      />
      <input
        type='hidden'
        name='_dforum_csrf'
        value={csrfToken}
      />
      {children}
    </form>
  )
}
