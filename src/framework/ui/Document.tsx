import { DEFAULT_FAVICON, DEFAULT_TITLE } from './Head.tsx'
import { rawHtml } from '../jsx.ts'

export interface DocumentProps {
  locale?: string
  stylesheets: readonly string[]
  inlineStyles?: string
  inlineStyleUrls?: readonly string[]
  transitionStyles?: string
  scripts: readonly string[]
  inlineScript?: string
  headString?: string
  sprite?: string
  subscriptions?: readonly string[]
  bootId?: string
  title?: string
  favicon?: string
  children: unknown
}

const BASE_STYLE =
  'svg[hidden]{display:none}.icon{display:inline-block;vertical-align:-0.125em;pointer-events:none;width:20px;height:20px;fill:currentColor}html.is-loading,html.is-loading *{cursor:progress !important}'

export function Document({
  locale = 'en',
  stylesheets,
  inlineStyles,
  inlineStyleUrls,
  transitionStyles,
  scripts,
  inlineScript,
  headString,
  sprite,
  subscriptions,
  bootId,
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
          {bootId ? (
            <meta
              name='x-boot'
              content={bootId}
            />
          ) : null}
          {subscriptions?.length ? (
            <meta
              name='x-subscriptions'
              content={subscriptions.join(' ')}
            />
          ) : null}
          <style>{rawHtml(BASE_STYLE)}</style>
          {transitionStyles ? (
            <style id='view-transitions'>{rawHtml(transitionStyles)}</style>
          ) : null}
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
          {inlineStyles && inlineStyleUrls?.length ? (
            <meta
              name='x-styles'
              content={JSON.stringify(inlineStyleUrls)}
            />
          ) : null}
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
