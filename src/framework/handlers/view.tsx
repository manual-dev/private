import { appConfig } from '../config.ts'
import { getBootId, getContext } from '../context.ts'
import { rawHtml, renderToString } from '../jsx.ts'
import { Document } from '../ui/Document.tsx'

import { constants } from 'node:http2'
import { resolve, sep } from 'node:path'
import { clientScripts } from 'virtual:views'

import type { ViewEntry } from '../jsx.ts'

const staticPrefix = '/static/'
const publicPrefix = '/public/'
const rootDir = resolve(import.meta.dir, '../../..')
const staticDir = resolve(rootDir, appConfig.staticDir)
const publicDir = resolve(rootDir, appConfig.publicDir)
const staticAssetCache = new Map<string, string>()
const themeLinkPattern =
  /<link\b[^>]*\bid=["']theme-stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/i

const queryOrHashPattern = /[?#]/
const styleClosePattern = /<\/style/gi
const scriptClosePattern = /<\/script/gi

async function readCachedStatic(
  href: string,
  prefix: string,
  baseDir: string
): Promise<string | undefined> {
  if (!href.startsWith(prefix)) {
    return undefined
  }

  const cleanHref = href.split(queryOrHashPattern, 1)[0]
  const cacheKey = `${baseDir}\0${cleanHref}`
  const cached = staticAssetCache.get(cacheKey)

  if (cached !== undefined) {
    return cached
  }

  const filePath = resolve(baseDir, cleanHref.slice(prefix.length))

  if (!filePath.startsWith(`${baseDir}${sep}`)) {
    return undefined
  }

  const file = Bun.file(filePath)

  if (!(await file.exists())) {
    return undefined
  }

  const content = await file.text()

  staticAssetCache.set(cacheKey, content)

  return content
}

async function readInlineStyles(
  stylesheets: readonly string[]
): Promise<string | undefined> {
  if (stylesheets.length === 0) {
    return undefined
  }

  const parts: string[] = []

  for (const href of stylesheets) {
    const css = await readCachedStatic(href, staticPrefix, staticDir)

    if (css === undefined) {
      return undefined
    }

    parts.push(css)
  }

  return parts.join('\n')
}

async function inlineThemeStylesheet(
  headString: string | undefined
): Promise<string | undefined> {
  if (!headString) {
    return undefined
  }

  const match = themeLinkPattern.exec(headString)

  if (!match) {
    return headString
  }

  const href = match[1]
  const css = await readCachedStatic(href, publicPrefix, publicDir)

  if (css === undefined) {
    return headString
  }

  return headString.replace(
    match[0],
    `<style id="theme-stylesheet" data-href="${Bun.escapeHTML(href)}">${css.replaceAll(styleClosePattern, '\\3c /style')}</style>`
  )
}

async function readInlineScripts(
  scripts: readonly string[]
): Promise<{ inlineScript?: string; scripts: string[] }> {
  if (scripts.length === 0) {
    return { scripts: [] }
  }

  const parts: string[] = []
  const remaining: string[] = []

  for (const src of scripts) {
    const js = await readCachedStatic(src, staticPrefix, staticDir)

    if (js === undefined) {
      remaining.push(src)
      continue
    }

    parts.push(js.replaceAll(scriptClosePattern, '<\\/script'))
  }

  return {
    inlineScript: parts.length > 0 ? parts.join('\n') : undefined,
    scripts: remaining
  }
}

export async function viewHandler(
  view: ViewEntry
): Promise<Response> {
  const context = getContext()
  const isAppNav =
    context.request.headers.get('app-navigation') === '1'
  const [inlineStyles, transitionStyles, resolvedScripts] = isAppNav
    ? [undefined, undefined, { inlineScript: undefined, scripts: view.scripts }]
    : await Promise.all([
        readInlineStyles(view.stylesheets),
        readCachedStatic('/public/transitions.css', publicPrefix, publicDir),
        readInlineScripts(clientScripts)
      ])
  const scripts = isAppNav
    ? view.scripts
    : [...resolvedScripts.scripts, ...view.scripts]
  const stylesheets =
    isAppNav || inlineStyles !== undefined ? [] : view.stylesheets
  const body = await renderToString(view.render())
  const headString = await inlineThemeStylesheet(context.headString)
  const routeSprite =
    !isAppNav && view.sprite
      ? await readCachedStatic(view.sprite, staticPrefix, staticDir)
      : undefined
  const sprite = isAppNav
    ? undefined
    : (routeSprite ??
      (context.icons?.size
        ? `<svg id="icon-sprite" hidden aria-hidden="true" data-morph-ignore>${[...context.icons.values()].join('')}</svg>`
        : undefined))
  const html = await renderToString(
    <Document
      stylesheets={stylesheets}
      inlineStyles={inlineStyles}
      inlineStyleUrls={
        inlineStyles !== undefined ? view.stylesheets : undefined
      }
      transitionStyles={transitionStyles?.replaceAll(
        styleClosePattern,
        '\\3c /style'
      )}
      scripts={scripts}
      inlineScript={resolvedScripts.inlineScript}
      headString={headString}
      sprite={sprite}
      subscriptions={
        context.subscriptions?.size
          ? [...context.subscriptions]
          : undefined
      }
      bootId={getBootId()}
    >
      {rawHtml(body)}
    </Document>
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  if (isAppNav && view.stylesheets.length > 0) {
    context.headers.set('X-Preload', JSON.stringify(view.stylesheets))
  }

  if (isAppNav && view.sprite) {
    context.headers.set('X-Icons', view.sprite)
  }

  return new Response(html, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
