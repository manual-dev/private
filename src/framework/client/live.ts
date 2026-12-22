import { refresh } from './navigation.ts'

const bootPrefix = '__boot:'
const socketUrl = `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/_ws`

let socket: WebSocket | undefined
let reloadTimer: ReturnType<typeof setTimeout> | undefined
let reconnectTimer: ReturnType<typeof setTimeout> | undefined
let reconnectDelay = 100
let serverBootId: string | undefined

function syncSubscriptions() {
  if (socket?.readyState !== WebSocket.OPEN) {
    return
  }

  const topics = [
    ...document.querySelectorAll<HTMLElement>('[data-live]')
  ]
    .flatMap((element) => (element.dataset.live ?? '').split(' '))
    .filter(Boolean)

  socket.send(topics.join(' '))
}

function connect() {
  const current = new WebSocket(socketUrl)
  socket = current

  current.addEventListener('open', () => {
    reconnectDelay = 100
    syncSubscriptions()
  })

  current.addEventListener('message', (event) => {
    if (
      typeof event.data === 'string' &&
      event.data.startsWith(bootPrefix)
    ) {
      const nextBootId = event.data.slice(bootPrefix.length)

      if (serverBootId && serverBootId !== nextBootId) {
        location.reload()

        return
      }

      serverBootId = nextBootId

      return
    }

    clearTimeout(reloadTimer)

    reloadTimer = setTimeout(() => {
      Promise.resolve(refresh()).catch(() => {})
    }, Math.random() * 150)
  })

  current.addEventListener('close', () => {
    clearTimeout(reconnectTimer)
    reconnectTimer = setTimeout(connect, reconnectDelay)
    reconnectDelay = Math.min(reconnectDelay * 2, 1000)
  })
}

window.navigation?.addEventListener(
  'navigatesuccess',
  syncSubscriptions
)

connect()
