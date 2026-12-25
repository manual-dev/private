import { appConfig } from '../config.ts'
import { getContext } from '../context.ts'
import { rawHtml, renderToString } from '../jsx.ts'
import { Document } from '../ui/Document.tsx'

import { constants } from 'node:http2'
import { resolve } from 'node:path'
import { clientScripts } from 'virtual:views'

import type { ViewEntry } from '../jsx.ts'

const staticPrefix = '/static/'
const publicPrefix = '/public/'
const rootDir = resolve(import.meta.dir, '../../..')
const staticDir = resolve(rootDir, appConfig.staticDir)
const publicDir = resolve(rootDir, appConfig.publicDir)
const spritePath = resolve(staticDir, '..', 'icon-sprite.svg')
const inlineStyleCache = new Map<string, string>()
let cachedSprite: string | null = null
const themeLinkPattern =
  /<link\b[^>]*\bid=["']theme-stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/i

async function readIconSprite(): Promise<string | undefined> {
  if (cachedSprite !== null) {
    return cachedSprite || undefined
  }

  const file = Bun.file(spritePath)

  if (!(await file.exists())) {
    return undefined
  }

  cachedSprite = await file.text()

  return cachedSprite || undefined
}

async function readCachedCss(
  href: string,
  prefix: string,
  baseDir: string
): Promise<string | undefined> {
  const cached = inlineStyleCache.get(href)

  if (cached !== undefined) {
    return cached
  }

  if (!href.startsWith(prefix)) {
    return undefined
  }

  const filePath = resolve(baseDir, href.slice(prefix.length))

  if (!filePath.startsWith(`${baseDir}/`)) {
    return undefined
  }

  const file = Bun.file(filePath)

  if (!(await file.exists())) {
    return undefined
  }

  const css = await file.text()

  inlineStyleCache.set(href, css)

  return css
}

async function readInlineStyles(
  stylesheets: readonly string[]
): Promise<string | undefined> {
  if (stylesheets.length === 0) {
    return undefined
  }

  const parts: string[] = []

  for (const href of stylesheets) {
    const css = await readCachedCss(href, staticPrefix, staticDir)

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
  const css = await readCachedCss(href, publicPrefix, publicDir)

  if (css === undefined) {
    return headString
  }

  return headString.replace(
    match[0],
    `<style id="theme-stylesheet" data-href="${href}">${css}</style>`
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
    const js = await readCachedCss(src, staticPrefix, staticDir)

    if (js === undefined) {
      remaining.push(src)
      continue
    }

    parts.push(js.replaceAll('</script', '<\\/script'))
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
  const allScripts = [...clientScripts, ...view.scripts]
  const [inlineStyles, resolvedScripts] = isAppNav
    ? [undefined, { inlineScript: undefined, scripts: [] as string[] }]
    : await Promise.all([
        readInlineStyles(view.stylesheets),
        readInlineScripts(allScripts)
      ])
  const stylesheets =
    isAppNav || inlineStyles !== undefined ? [] : view.stylesheets
  const body = renderToString(view.render())
  const headString = await inlineThemeStylesheet(context.headString)
  const sprite = isAppNav
    ? undefined
    : ((await readIconSprite()) ??
      (context.icons?.size
        ? `<svg id="icon-sprite" hidden aria-hidden="true" data-morph-ignore>${[...context.icons.values()].join('')}</svg>`
        : undefined))
  const html = renderToString(
    <Document
      stylesheets={stylesheets}
      inlineStyles={inlineStyles}
      scripts={resolvedScripts.scripts}
      inlineScript={resolvedScripts.inlineScript}
      headString={headString}
      sprite={sprite}
      subscriptions={
        context.subscriptions?.size
          ? [...context.subscriptions]
          : undefined
      }
    >
      {rawHtml(body)}
    </Document>
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  if (isAppNav && view.stylesheets.length > 0) {
    context.headers.set('X-Preload', JSON.stringify(view.stylesheets))
  }

  return new Response(html, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
