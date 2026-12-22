import { Document, viewModules } from './view-modules.ts'

async function bundle(
  url: URL,
  routes: Record<string, Response>
): Promise<string | undefined> {
  const entry = Bun.fileURLToPath(url)

  if (!(await Bun.file(entry).exists())) {
    return
  }

  const result = await Bun.build({
    entrypoints: [entry],
    target: 'browser',
    minify: true,
    sourcemap: 'external',
    publicPath: '/static',
    naming: '[hash].[ext]'
  })

  if (!result.success) {
    throw new AggregateError(result.logs, `Failed to build ${entry}`)
  }

  let primaryHref: string | undefined

  for (const out of result.outputs) {
    const href = `/static/${out.path.replace(/^\.\//, '')}`

    routes[href] = new Response(out, {
      headers: {
        'Content-Type': out.type,
        ...(out.hash && out.hash !== '00000000'
          ? { ETag: `"${out.hash}"` }
          : {})
      }
    })

    if (out.kind === 'entry-point' || out.path.endsWith('.css')) {
      primaryHref ??= href
    }
  }

  return primaryHref
}

export async function buildBrowserAssets(): Promise<
  Record<string, Response>
> {
  const routes: Record<string, Response> = {}

  Document.frameworkScript = await bundle(
    new URL('./client/index.ts', import.meta.url),
    routes
  )

  await Promise.all(
    Object.entries(viewModules).map(async ([file, mod]) => {
      const dir = new URL('./', new URL(file, import.meta.url))

      ;[mod.default.browserScript, mod.default.stylesheet] =
        await Promise.all([
          bundle(new URL('browser.ts', dir), routes),
          bundle(new URL('style.css', dir), routes)
        ])
    })
  )

  return routes
}
