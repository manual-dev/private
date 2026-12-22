import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, extname, relative, resolve } from 'node:path'

const isDev = Bun.env.NODE_ENV !== 'production'
const srcDir = resolve(import.meta.dir, '..')
const assetPattern =
  /\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot)$/i

const assets = new Map<string, string>()

function registerAsset(filePath: string): string {
  const href = isDev
    ? `/static/${relative(srcDir, filePath).replaceAll('\\', '/')}`
    : `/static/${Bun.hash(readFileSync(filePath)).toString(36)}${extname(filePath).toLowerCase()}`

  assets.set(href, filePath)

  return href
}

Bun.plugin({
  name: 'dforum-runtime-assets',
  setup(build) {
    build.onLoad({ filter: assetPattern }, (args) => ({
      exports: { default: registerAsset(args.path) },
      loader: 'object'
    }))
  }
})

export const staticAssetBuildPlugin: Bun.BunPlugin = {
  name: 'dforum-static-assets',
  setup(build) {
    build.onResolve({ filter: assetPattern }, (args) => {
      if (
        args.kind !== 'url-token' ||
        /^(?:https?:|data:|\/)/.test(args.path)
      ) {
        return null
      }

      const filePath = resolve(dirname(args.importer), args.path)

      return { path: registerAsset(filePath), external: true }
    })

    build.onLoad({ filter: assetPattern }, (args) => ({
      contents: `export default ${JSON.stringify(registerAsset(args.path))}`,
      loader: 'js'
    }))
  }
}

export async function writeStaticAssets(
  staticDir: string
): Promise<void> {
  await Promise.all(
    [...assets].map(([href, filePath]) => {
      const dest = resolve(staticDir, href.slice('/static/'.length))

      mkdirSync(dirname(dest), { recursive: true })

      return Bun.write(dest, Bun.file(filePath))
    })
  )
}
