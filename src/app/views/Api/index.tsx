import { echo } from './api.ts'

export const route = '/api-demo'

export default () => {
  return (
    <>
      <h1>try an api function</h1>
      <p>submit this form to see the api response</p>
      <form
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
      </form>
    </>
  )
}
