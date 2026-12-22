import type { WebSocketHandler } from 'bun'

const bootId = crypto.randomUUID()

export const websocketHandler: WebSocketHandler<undefined> = {
  maxPayloadLength: 8192,
  open(webSocket) {
    webSocket.send(`__boot:${bootId}`)
  },
  message(webSocket, data) {
    if (typeof data !== 'string') {
      webSocket.close(1003)

      return
    }

    const next = new Set(data.split(' ').filter(Boolean))

    for (const topic of webSocket.subscriptions) {
      if (!next.has(topic)) {
        webSocket.unsubscribe(topic)
      }
    }

    for (const topic of next) {
      if (!webSocket.isSubscribed(topic)) {
        webSocket.subscribe(topic)
      }
    }
  }
}
