import { subscribe } from '#context'
import * as api from './api.ts'

export const route = '/live'

export default () => {
  subscribe('live-demo')

  return (
    <section>
      <h1>live updates</h1>
      <p>
        open this page in two tabs, then send a api.refresh from either
        tab.
      </p>
      <p>this page rendered at {new Date().toISOString()}.</p>

      <button action={api.refresh}>api.refresh all open tabs</button>
    </section>
  )
}
