import { actionsPlugin } from './actions.ts'
import { buildClientAssets } from './assets.ts'
import { buildMessages, i18nPlugin } from './i18n.ts'
import { migrationsPlugin } from './migrations.ts'
import { publicPlugin } from './public.ts'
import { routesPlugin } from './routes.ts'
import { viewAssetsPlugin } from './view-assets.ts'

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const rootDir = resolve(import.meta.dir, '../../..')
const viewsDir = resolve(rootDir, 'src/app/views')
const messagesDir = resolve(rootDir, 'src/app/messages')
const staticDir = resolve(rootDir, 'dist/static')
const i18nDir = resolve(rootDir, 'dist/i18n')

export function createFrameworkPlugins(): Bun.BunPlugin[] {
  return [
    publicPlugin,
    i18nPlugin,
    viewAssetsPlugin,
    actionsPlugin,
    routesPlugin,
    migrationsPlugin
  ]
}

const isServerEntry = Bun.main
  .replaceAll('\\', '/')
  .endsWith('/start.ts')

if (isServerEntry || !existsSync(i18nDir)) {
  await buildMessages({ viewsDir, messagesDir, outDir: i18nDir })
}

for (const plugin of createFrameworkPlugins()) {
  await Bun.plugin(plugin)
}

if (isServerEntry || !existsSync(staticDir)) {
  await buildClientAssets({ viewsDir, staticDir })
}
