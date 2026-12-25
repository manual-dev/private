import { rawHtml } from '../jsx.ts'

export interface DocumentProps {
  locale: string
  stylesheets: readonly string[]
  scripts: readonly string[]
  head?: readonly string[]
  sprite?: string
  title?: string
  favicon?: string
  children: unknown
}

const DEFAULT_TITLE = 'dforum'
const DEFAULT_FAVICON = '/public/favicon.svg'
const BASE_STYLE =
  'svg[hidden]{display:none}.icon{display:inline-block;flex-shrink:0;vertical-align:-0.125em}html.is-loading,html.is-loading *{cursor:progress !important}'

const titleTagPattern = /<title\b[^>]*>[\s\S]*?<\/title>/i
const iconLinkPattern =
  /<link\b[^>]*\brel=["'](?:shortcut\s+)?icon["'][^>]*>/i
const stylesheetLinkPattern =
  /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi

function splitHeadMarkup(head: readonly string[] = []): {
  hasTitle: boolean
  hasIcon: boolean
  stylesheets: string[]
  extras: string[]
} {
  const joined = head.join('')
  const hasTitle = titleTagPattern.test(joined)
  const hasIcon = iconLinkPattern.test(joined)
  const stylesheets: string[] = []
  const extras: string[] = []

  for (const chunk of head) {
    const remaining = chunk.replaceAll(
      stylesheetLinkPattern,
      (match) => {
        stylesheets.push(match)

        return ''
      }
    )

    if (remaining) {
      extras.push(remaining)
    }
  }

  return { hasTitle, hasIcon, stylesheets, extras }
}

export function Document({
  locale,
  stylesheets,
  scripts,
  head,
  sprite,
  title = DEFAULT_TITLE,
  favicon = DEFAULT_FAVICON,
  children
}: DocumentProps): unknown {
  const parsed = splitHeadMarkup(head)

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
          {parsed.hasTitle ? null : <title>{title}</title>}
          {parsed.hasIcon ? null : (
            <link
              rel='icon'
              type='image/svg+xml'
              href={favicon}
            />
          )}
          <style>{rawHtml(BASE_STYLE)}</style>
          {parsed.stylesheets.map((tag) => rawHtml(tag))}
          {stylesheets.map((href) => (
            <link
              rel='stylesheet'
              href={href}
            />
          ))}
          {parsed.extras.map((tag) => rawHtml(tag))}
          {scripts.map((src) => (
            <script
              type='module'
              src={src}
            />
          ))}
        </head>
        <body>
          {sprite ? rawHtml(sprite) : null}
          {children}
        </body>
      </html>
    </>
  )
}
