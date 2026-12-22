declare module '*.svg' {
  const src: string

  export default src
}

declare module '*.png' {
  const src: string

  export default src
}

declare module '*.jpg' {
  const src: string

  export default src
}

declare module '*.jpeg' {
  const src: string

  export default src
}

declare module '*.webp' {
  const src: string

  export default src
}

declare module '*.avif' {
  const src: string

  export default src
}

declare module '*.woff2' {
  const src: string

  export default src
}

declare module '/public/*' {
  const url: string

  export default url
}

declare module 'virtual:routes' {
  import type { DocumentComponent, ViewComponent } from './framework/jsx.ts'

  export const Document: DocumentComponent
  export const routes: Record<string, ViewComponent>
}

declare module 'virtual:actions' {
  import type { ActionFunction } from './framework/jsx.ts'

  const actions: Partial<Record<string, ActionFunction>>

  export default actions
}

declare module 'virtual:migrations' {
  import type { Migration } from './framework/database.ts'

  const migrations: readonly Migration[]

  export default migrations
}

declare module 'virtual:i18n' {
  export type Locale = string
  export const locales: readonly string[]
  export function isLocale(locale: unknown): locale is Locale
  export function overwriteGetLocale(fn: () => Locale): void
}

interface FormData {
  toJSON(): Record<string, FormDataEntryValue | FormDataEntryValue[]>
}
