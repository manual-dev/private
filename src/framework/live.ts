import { getContext } from './context.ts'

import type { LiveSocket, WebSocketData } from './types.ts'
import type { Server } from 'bun'

const invalidTopic = /[\s\0]/u

let activeServer: Server<WebSocketData> | undefined

export function setLiveServer(
  server: Server<WebSocketData> | undefined
): void {
  activeServer = server
}

export function subscribe(topic: string): void {
  const topics = getContext().subscriptions

  if (!topics) {
    throw new Error('Subscribe while rendering a view.')
  }

  if (!topic || invalidTopic.test(topic)) {
    throw new TypeError(
      'Expected a nonempty topic without whitespace or null characters.'
    )
  }

  topics.add(topic)
}

export function publish(topic: string): void {
  activeServer?.publish(topic, topic)
}

export function syncLiveSubscriptions(
  webSocket: LiveSocket,
  message: string
): void {
  const current = webSocket.data.topics
  const next = new Set(message.split(' ').filter(Boolean))

  for (const topic of current) {
    if (!next.has(topic)) {
      webSocket.unsubscribe(topic)
    }
  }

  for (const topic of next) {
    if (!current.has(topic)) {
      webSocket.subscribe(topic)
    }
  }

  webSocket.data.topics = next
}
