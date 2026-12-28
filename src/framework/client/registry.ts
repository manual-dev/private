const HANDLERS_KEY = Symbol.for('dforum.handlers')

export type EventHandler = (event: Event) => unknown
export type HandlerRegistry = Map<string, EventHandler>

export function getHandlerRegistry(): HandlerRegistry {
  const store = globalThis as Record<
    symbol,
    HandlerRegistry | undefined
  >

  return (store[HANDLERS_KEY] ??= new Map())
}

export function registerHandlers(
  scope: string,
  mod: Record<string, unknown>
): void {
  const registry = getHandlerRegistry()

  for (const [name, value] of Object.entries(mod)) {
    if (name !== 'default' && typeof value === 'function') {
      registry.set(`${scope}/${name}`, value as EventHandler)
    }
  }
}
