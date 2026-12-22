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

export function getActionUrl(
  action: ActionFunction
): string | undefined {
  return actionUrls.get(action)
}
