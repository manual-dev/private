export interface ViewAssets {
  stylesheet?: string
  browserScript?: string
}

export interface ViewComponent<P = Record<string, unknown>> {
  (props?: P): unknown
  __assets?: ViewAssets
}

export interface DocumentProps {
  children: unknown
  locale: string
  locales: string[]
}

export interface DocumentComponent {
  (props: DocumentProps): unknown
  __assets?: ViewAssets
}

export interface LanguageContext {
  locale: string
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

export interface ActionFunction {
  (context: ActionContext): unknown
  __actionUrl?: string
}

export interface HttpServerOptions {
  staticDir?: string
  publicDir?: string
  port?: number
  host?: string
}

export interface Migration {
  file: string
  sql: string
}

export interface OpenDatabaseOptions {
  file?: string
  migrations?: readonly Migration[]
}
