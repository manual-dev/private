import {
  BOOT_CHANNEL,
  createCentrifugoPublisher,
  publishToCentrifugo
} from './centrifugo.ts'
import { appConfig } from './config.ts'
import { setBootId, setPublisher } from './context.ts'
import { closeSurreal } from './database.ts'
import { startHttpServer } from './http.ts'

const trailingSlashPattern = /\/+$/
const { host, appPort } = appConfig
const bootId = crypto.randomUUID()
const centrifugoUrl = Bun.env.CENTRIFUGO_URL?.replace(
  trailingSlashPattern,
  ''
)
const centrifugoApiKey = Bun.env.CENTRIFUGO_API_KEY

if (!Number.isInteger(appPort) || appPort <= 0 || appPort >= 65_536) {
  throw new Error(`Invalid app port value: ${appPort}`)
}

if (centrifugoUrl && centrifugoApiKey) {
  const instance = { url: centrifugoUrl, apiKey: centrifugoApiKey }

  setPublisher(createCentrifugoPublisher(instance))
  void publishToCentrifugo(instance, BOOT_CHANNEL, { bootId }).catch(
    (error) => {
      console.error(error)
    }
  )
}

setBootId(bootId)

const server = startHttpServer({
  host,
  port: appPort
})

let shuttingDown = false

function shutdown(): void {
  if (shuttingDown) {
    return
  }

  shuttingDown = true
  setPublisher(undefined)
  setBootId(undefined)
  void server
    .stop(true)
    .then(() => closeSurreal())
    .finally(() => {
      process.exit(0)
    })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
