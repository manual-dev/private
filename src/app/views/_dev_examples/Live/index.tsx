import { subscribe } from '#context'
import { Form } from '#ui'
import { refresh } from './api.ts'

export const route = '/live'

export default () => {
  subscribe('live-demo')

  return (
    <section>
      <h1>live updates</h1>
      <p>
        open this page in two tabs, then send a refresh from either
        tab.
      </p>
      <p>this page rendered at {new Date().toISOString()}.</p>
      <Form action={refresh}>
        <button>refresh all open tabs</button>
      </Form>
    </section>
  )
}
