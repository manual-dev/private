const bootChannel = 'system/boot'
const socketUrl = `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/_ws`

interface CentrifugoReply {
  id?: number
  connect?: Record<string, unknown>
  push?: {
    channel?: string
    pub?: {
      data?: {
        bootId?: string
      }
    }
  }
}

let socket: WebSocket | undefined
let reloadTimer: ReturnType<typeof setTimeout> | undefined
let reconnectTimer: ReturnType<typeof setTimeout> | undefined
let reconnectDelay = 100
let nextCommandId = 1
let connected = false
let closing = false
let serverBootId =
  document.head.querySelector<HTMLMetaElement>('meta[name="x-boot"]')
    ?.content || undefined
const activeSubscriptions = new Set<string>()

function sendCommand(payload: Record<string, unknown>): void {
  if (socket?.readyState !== WebSocket.OPEN) {
    return
  }

  socket.send(JSON.stringify({ id: nextCommandId++, ...payload }))
}

function readDesiredChannels(): Set<string> {
  const content =
    document.head.querySelector<HTMLMetaElement>(
      'meta[name="x-subscriptions"]'
    )?.content ?? ''
  const channels = new Set<string>([bootChannel])

  for (const channel of content.split(' ')) {
    if (channel) {
      channels.add(channel)
    }
  }

  return channels
}

function syncSubscriptions(): void {
  if (!connected || socket?.readyState !== WebSocket.OPEN) {
    return
  }

  const next = readDesiredChannels()

  for (const channel of activeSubscriptions) {
    if (!next.has(channel)) {
      activeSubscriptions.delete(channel)
      sendCommand({ unsubscribe: { channel } })
    }
  }

  for (const channel of next) {
    if (!activeSubscriptions.has(channel)) {
      activeSubscriptions.add(channel)
      sendCommand({ subscribe: { channel } })
    }
  }
}

function scheduleRefresh(): void {
  clearTimeout(reloadTimer)

  reloadTimer = setTimeout(() => {
    import('./navigation.ts')
      .then((nav) => nav.refresh())
      .catch(() => {})
  }, Math.random() * 150)
}

function handleMessage(
  current: WebSocket,
  message: CentrifugoReply
): void {
  if (Object.keys(message).length === 0) {
    if (current.readyState === WebSocket.OPEN) {
      current.send('{}')
    }

    return
  }

  if (message.connect) {
    connected = true
    syncSubscriptions()

    return
  }

  const channel = message.push?.channel

  if (!channel || !message.push?.pub) {
    return
  }

  if (channel === bootChannel) {
    const nextBootId = message.push.pub.data?.bootId

    if (typeof nextBootId === 'string' && nextBootId) {
      if (serverBootId && serverBootId !== nextBootId) {
        location.reload()

        return
      }

      serverBootId = nextBootId
    }

    return
  }

  scheduleRefresh()
}

function handleFrame(current: WebSocket, data: unknown): void {
  if (typeof data !== 'string') {
    return
  }

  for (const line of data.split('\n')) {
    if (!line) {
      continue
    }

    try {
      const parsed = JSON.parse(line) as CentrifugoReply

      if (parsed && typeof parsed === 'object') {
        handleMessage(current, parsed)
      }
    } catch {
      // WHY: malformed frames should not tear down live subscriptions.
    }
  }
}

function connect(): void {
  if (closing) {
    return
  }

  const current = new WebSocket(socketUrl)

  socket = current
  connected = false
  activeSubscriptions.clear()

  current.addEventListener('open', () => {
    reconnectDelay = 100
    nextCommandId = 1
    sendCommand({ connect: {} })
  })

  current.addEventListener('message', (event) => {
    handleFrame(current, event.data)
  })

  current.addEventListener('close', () => {
    connected = false
    activeSubscriptions.clear()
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
  connected = false
  activeSubscriptions.clear()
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
