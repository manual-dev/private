declare module 'virtual:routes' {
  import type { DocumentComponent, ViewComponent } from './types.ts'

  export const Document: DocumentComponent
  export const routes: Record<string, ViewComponent>
}

declare module 'virtual:actions' {
  import type { ActionFunction } from './types.ts'

  const actions: Partial<Record<string, ActionFunction>>

  export default actions
}

declare module 'virtual:migrations' {
  import type { Migration } from './types.ts'

  const migrations: readonly Migration[]

  export default migrations
}

declare module 'virtual:i18n' {
  export type Locale = string
  export const locales: readonly string[]
  export function isLocale(locale: unknown): locale is Locale
  export function overwriteGetLocale(fn: () => Locale): void
}
