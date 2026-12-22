import { readFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'

const assetPattern =
  /\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot)$/i

const assets = new Map<string, string>()

function registerAsset(filePath: string): string {
  const hash = Bun.hash(readFileSync(filePath)).toString(36)
  const href = `/static/${hash}${extname(filePath).toLowerCase()}`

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
    [...assets].map(([href, filePath]) =>
      Bun.write(
        resolve(staticDir, href.slice('/static/'.length)),
        Bun.file(filePath)
      )
    )
  )
}
