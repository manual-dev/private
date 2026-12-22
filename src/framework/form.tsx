import { getContext } from './context.ts'

import type { JsxProps } from './jsx.ts'
import type { ActionFunction } from './types.ts'

const actions = new Map<string, ActionFunction>()
const actionUrls = new WeakMap<ActionFunction, string>()

export function registerAction(
  id: string,
  handler: ActionFunction
): void {
  actions.set(id, handler)
  actionUrls.set(handler, `/api?fn=${id}`)
}

export function getAction(id: string): ActionFunction | undefined {
  return actions.get(id)
}

export interface FormProps extends JsxProps {
  action: ActionFunction | string
  method?: string
}

export function Form({
  action,
  method = 'post',
  children,
  ...props
}: FormProps) {
  let href: string

  if (typeof action === 'function') {
    const registered = actionUrls.get(action)

    if (!registered) {
      throw new TypeError(
        `Form action "${action.name || '(anonymous)'}" must be exported from its view module.`
      )
    }

    href = registered
  } else {
    href = action
  }

  const context = getContext()
  const csrfToken = (context.csrfToken ??= Bun.CSRF.generate())

  return (
    <form
      method={method}
      action={href}
      {...props}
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
