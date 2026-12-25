import { actionsPlugin } from './actions.ts'
import { buildClientAssets, readAssetManifest } from './assets.ts'
import { cssPlugin } from './css.ts'
import { eventsPlugin } from './events.ts'
import { i18nPlugin } from './i18n.ts'
import { runMigrations } from './migrations.ts'
import { publicPlugin } from './public.ts'
import { viewsPlugin } from './views.ts'
import { setEventManifest } from '../jsx.ts'

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const rootDir = resolve(import.meta.dir, '../../..')
const viewsDir = resolve(rootDir, 'src/app/views')
const staticDir = resolve(rootDir, 'dist/static')

export const frameworkPlugins: Bun.BunPlugin[] = [
  publicPlugin,
  cssPlugin,
  i18nPlugin,
  actionsPlugin,
  eventsPlugin,
  viewsPlugin
]

const isServerEntry = Bun.main
  .replaceAll('\\', '/')
  .endsWith('/start.ts')

for (const plugin of frameworkPlugins) {
  await Bun.plugin(plugin)
}

if (isServerEntry) {
  await runMigrations({ watch: true })
}

const manifestPath = resolve(rootDir, 'dist/manifest.json')

if (
  isServerEntry ||
  !existsSync(staticDir) ||
  !existsSync(manifestPath)
) {
  const manifest = await buildClientAssets(viewsDir, staticDir)

  if (isServerEntry) {
    setEventManifest(manifest)
  }
} else if (isServerEntry) {
  setEventManifest(await readAssetManifest(manifestPath))
}
