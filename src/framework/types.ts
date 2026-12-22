import type { IntlShape } from '@formatjs/intl'

export interface ViewComponent<P = Record<string, unknown>> {
  (props?: P): unknown
}

export interface DocumentProps {
  children: unknown
  locale: string
  locales: string[]
}

export interface DocumentComponent {
  (props: DocumentProps): unknown
}

export interface LanguageContext {
  locale: string
  intl: IntlShape<string>
}

export interface RequestContext extends LanguageContext {
  request: Request
  params: Record<string, string | undefined>
  statusCode: number
  headers: Headers
  stylesheets?: Set<string>
  scripts?: Set<string>
  csrfToken?: string
}

export interface ActionContext {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}

export type ActionFunction = (context: ActionContext) => unknown

export interface HttpServerOptions {
  staticDir?: string
  publicDir?: string
  port?: number
  host?: string
}

export interface OpenDatabaseOptions {
  app?: string
  file?: string
}
