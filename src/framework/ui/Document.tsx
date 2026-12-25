import { rawHtml } from '../jsx.ts'

export interface DocumentProps {
  locale?: string
  stylesheets: readonly string[]
  inlineStyles?: string
  scripts: readonly string[]
  inlineScript?: string
  headString?: string
  sprite?: string
  subscriptions?: readonly string[]
  title?: string
  favicon?: string
  children: unknown
}

const DEFAULT_TITLE = 'dforum'
const DEFAULT_FAVICON = '/public/favicon.svg'
const BASE_STYLE =
  'svg[hidden]{display:none}.icon{display:inline-block;flex-shrink:0;vertical-align:-0.125em;pointer-events:none;width:20px;height:20px;fill:currentColor}html.is-loading,html.is-loading *{cursor:progress !important}'

export function Document({
  locale = 'en',
  stylesheets,
  inlineStyles,
  scripts,
  inlineScript,
  headString,
  sprite,
  subscriptions,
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
          {subscriptions?.length ? (
            <meta
              name='x-subscriptions'
              content={subscriptions.join(' ')}
            />
          ) : null}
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
          {inlineStyles ? (
            <style id='view-styles'>{rawHtml(inlineStyles)}</style>
          ) : null}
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
          {inlineScript ? (
            <script
              id='client-script'
              type='module'
              data-morph-ignore
            >
              {rawHtml(inlineScript)}
            </script>
          ) : null}
          <form
            id='__ghost'
            method='post'
            hidden
          />
        </body>
      </html>
    </>
  )
}
