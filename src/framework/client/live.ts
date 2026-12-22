import { refresh } from './navigation.ts'

const socketUrl = new URL(location.href)
socketUrl.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
socketUrl.hash = ''

let socket: WebSocket | undefined
let reloadTimer: ReturnType<typeof setTimeout> | undefined
let reconnectTimer: ReturnType<typeof setTimeout> | undefined
let reconnectDelay = 100
let serverBootId: string | undefined

function syncSubscriptions() {
  if (socket?.readyState !== WebSocket.OPEN) {
    return
  }

  const topics = (document.documentElement.dataset.live ?? '')
    .split(' ')
    .filter(Boolean)

  socket.send(topics.join(' '))
}

function connect() {
  const current = new WebSocket(socketUrl.href)
  socket = current

  current.addEventListener('open', () => {
    reconnectDelay = 100
    syncSubscriptions()
  })

  current.addEventListener('message', (event) => {
    if (
      typeof event.data === 'string' &&
      event.data.startsWith('__boot:')
    ) {
      const nextBootId = event.data.slice(7)

      if (serverBootId && serverBootId !== nextBootId) {
        location.reload()

        return
      }

      serverBootId = nextBootId

      return
    }

    if (event.data === '__dev') {
      location.reload()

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
