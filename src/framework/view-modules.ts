import {
  registerViewAssets,
  setClientScript
} from './view-assets.ts'

import { resolve } from 'node:path'

import type { DocumentComponent, ViewComponent } from './types.ts'
import type { BuildManifest } from './view-assets.ts'

export interface ViewModule {
  default: ViewComponent
  route?: string
  [exportName: string]: unknown
}

const rootDir = resolve(import.meta.dir, '../..')
const manifestPath = resolve(rootDir, 'dist/manifest.json')
const manifestFile = Bun.file(manifestPath)
const manifest: BuildManifest = (await manifestFile.exists())
  ? ((await manifestFile.json()) as BuildManifest)
  : { views: {}, assets: {} }

setClientScript(manifest.clientScript)

export const viewModules = import.meta.glob<ViewModule>(
  '../app/views/**/index.tsx',
  { eager: true }
)

for (const [file, mod] of Object.entries(viewModules)) {
  const viewKey = `src/${file.slice(3)}`
  const assets = manifest.views[viewKey]

  if (assets) {
    registerViewAssets(mod.default, assets)
  }
}

export const Document = viewModules['../app/views/@Root/index.tsx']
  .default as unknown as DocumentComponent
