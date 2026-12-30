import { publish } from '#context'

export function refresh() {
  publish('live-demo')
}
