import { Form } from '#ui'
import { echo } from './api.ts'
import * as css from './style.css'

export const route = '/api-demo'

export default () => {
  return (
    <>
      <h1>try an api function</h1>
      <p>submit this form to see the api response</p>
      <Form
        action={echo}
        class={css.form}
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
