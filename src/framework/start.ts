import { mkdirSync, watch } from 'node:fs'
import { resolve } from 'node:path'
import { buildBrowserAssets } from './build.ts'
import { publish } from './context.ts'
import { closeDatabase, openDatabase } from './database.ts'
import { startHttpServer } from './http.ts'
import { ORIGINALS_DIR, VARIANTS_DIR } from './media.ts'

const isDev = Bun.env.NODE_ENV !== 'production'
const srcDir = resolve(import.meta.dir, '..')
const browserAssetPattern =
  /(?:^|\/)(?:browser\.ts|framework\/client\/.*)|\.(?:css|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|eot)$/i

const staticDir = await buildBrowserAssets()

await openDatabase()
mkdirSync(ORIGINALS_DIR, { recursive: true })
mkdirSync(VARIANTS_DIR, { recursive: true })

const server = startHttpServer({
  staticDir,
  host: Bun.env.HOST ?? '0.0.0.0'
})

let rebuildTimer: ReturnType<typeof setTimeout> | undefined
const watcher = isDev
  ? watch(srcDir, { recursive: true }, (_event, filename) => {
      if (!filename) {
        return
      }

      const normalized = String(filename).replaceAll('\\', '/')

      if (!browserAssetPattern.test(normalized)) {
        return
      }

      clearTimeout(rebuildTimer)
      rebuildTimer = setTimeout(async () => {
        try {
          await buildBrowserAssets()
          publish('__dev')
        } catch (error) {
          console.error(error)
        }
      }, 50)
    })
  : undefined

function shutdown(): void {
  clearTimeout(rebuildTimer)
  watcher?.close()
  void server.stop(true)
  closeDatabase()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
