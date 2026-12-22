import { db } from '#database'
import { Form } from '#form'

export const route = '/api-demo'

export function echo({ data }) {
  const { version } = db!
    .query('SELECT sqlite_version() AS version')
    .get() as {
    version: string
  }

  return Response.json({
    message: data.message,
    sqliteVersion: version
  })
}

export default () => {
  return (
    <>
      <h1>try an api function</h1>
      <p>submit this form to see the api response</p>
      <Form
        action={echo}
        class='form'
      >
        <label>
          message
          <input
            name='message'
            required
          />
        </label>
        <button>send</button>
      </Form>
    </>
  )
}
