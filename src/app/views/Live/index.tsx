import { publish, subscribe } from '#context'
import { Form } from '#form'

export const route = '/live'

export function refresh() {
  publish('live-demo')
}

export default () => {
  subscribe('live-demo')

  return (
    <>
      <h1>live updates</h1>
      <p>
        open this page in two tabs, then send a refresh from either
        tab.
      </p>
      <p>this page rendered at {new Date().toISOString()}.</p>
      <Form action={refresh}>
        <button>refresh all open tabs</button>
      </Form>
    </>
  )
}
