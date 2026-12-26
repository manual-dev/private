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

  const content =
    document.head.querySelector<HTMLMetaElement>(
      'meta[name="x-subscriptions"]'
    )?.content ?? ''

  socket.send(content)
}

let closing = false

function connect() {
  if (closing) {
    return
  }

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
      import('./navigation.ts')
        .then((nav) => nav.refresh())
        .catch(() => {})
    }, Math.random() * 150)
  })

  current.addEventListener('close', () => {
    clearTimeout(reloadTimer)
    clearTimeout(reconnectTimer)

    if (closing) {
      return
    }

    reconnectTimer = setTimeout(connect, reconnectDelay)
    reconnectDelay = Math.min(reconnectDelay * 2, 1000)
  })
}

window.addEventListener('pagehide', () => {
  closing = true
  clearTimeout(reloadTimer)
  clearTimeout(reconnectTimer)
  socket?.close()
})

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) {
    return
  }

  closing = false

  if (
    !socket ||
    socket.readyState === WebSocket.CLOSED ||
    socket.readyState === WebSocket.CLOSING
  ) {
    connect()
  }
})

window.navigation?.addEventListener(
  'navigatesuccess',
  syncSubscriptions
)

connect()
