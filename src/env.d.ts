declare module '*.css' {
  const styles: Record<string, string>

  export = styles
}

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

declare module 'virtual:views' {
  import type { DocumentEntry, ViewEntry } from './framework/jsx.ts'

  export const document: DocumentEntry
  export const views: Record<string, ViewEntry>
}

declare module 'virtual:actions' {
  import type { ActionFunction } from './framework/jsx.ts'

  const actions: Partial<Record<string, ActionFunction>>

  export default actions
}

declare module 'virtual:i18n' {
  export const locales: readonly string[]
}

interface FormData {
  toJSON(): Record<string, FormDataEntryValue | FormDataEntryValue[]>
}

interface Window {
  UI_COOKIE: import('./framework/ui-cookie.ts').UiCookieApi
}
