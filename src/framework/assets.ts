import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'

import type { BuildManifest } from './view-assets.ts'

const rootDir = resolve(import.meta.dir, '../..')
const manifestPath = resolve(rootDir, 'dist/manifest.json')
const assetPattern =
  /\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot)$/i

let manifest: BuildManifest | undefined

function loadManifest(): BuildManifest {
  if (!manifest) {
    manifest = existsSync(manifestPath)
      ? (JSON.parse(
          readFileSync(manifestPath, 'utf8')
        ) as BuildManifest)
      : { views: {}, assets: {} }
  }

  return manifest
}

Bun.plugin({
  name: 'dforum-manifest-assets',
  setup(build) {
    build.onLoad({ filter: assetPattern }, (args) => {
      const key = relative(rootDir, args.path).replaceAll('\\', '/')
      const href = loadManifest().assets[key]

      if (!href) {
        throw new Error(
          `Asset "${key}" is missing from dist/manifest.json. Run "bun run build".`
        )
      }

      return {
        exports: { default: href },
        loader: 'object'
      }
    })
  }
})
