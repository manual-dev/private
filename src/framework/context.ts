import { AsyncLocalStorage } from 'node:async_hooks'

import type { RequestContext } from './types.ts'
import type { Server } from 'bun'

const invalidTopic = /[\s\0]/u

export const requests = new AsyncLocalStorage<RequestContext>()

let activeServer: Server<undefined> | undefined

export function setServer(server: Server<undefined>): void {
  activeServer = server
}

export function getContext(): RequestContext {
  const context = requests.getStore()

  if (!context) {
    throw new Error(
      'Request context is only available during a request.'
    )
  }

  return context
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
