import { rawHtml } from '../jsx.ts'

export interface DocumentProps {
  locale: string
  stylesheets: readonly string[]
  scripts: readonly string[]
  headString?: string
  sprite?: string
  title?: string
  favicon?: string
  children: unknown
}

const DEFAULT_TITLE = 'dforum'
const DEFAULT_FAVICON = '/public/favicon.svg'
const BASE_STYLE =
  'svg[hidden]{display:none}.icon{display:inline-block;flex-shrink:0;vertical-align:-0.125em;pointer-events:none}html.is-loading,html.is-loading *{cursor:progress !important}'

export function Document({
  locale,
  stylesheets,
  scripts,
  headString,
  sprite,
  title = DEFAULT_TITLE,
  favicon = DEFAULT_FAVICON,
  children
}: DocumentProps): unknown {
  return (
    <>
      {rawHtml('<!doctype html>')}
      <html lang={locale}>
        <head>
          <meta charSet='utf-8' />
          <meta
            name='viewport'
            content='width=device-width, initial-scale=1'
          />
          <style>{rawHtml(BASE_STYLE)}</style>
          {headString ? (
            rawHtml(headString)
          ) : (
            <>
              <title>{title}</title>
              <link
                rel='icon'
                type='image/svg+xml'
                href={favicon}
              />
            </>
          )}
          {stylesheets.map((href) => (
            <link
              rel='stylesheet'
              href={href}
            />
          ))}
          {scripts.map((src) => (
            <script
              type='module'
              src={src}
            />
          ))}
        </head>
        <body>
          {children}
          {sprite ? rawHtml(sprite) : null}
        </body>
      </html>
    </>
  )
}
