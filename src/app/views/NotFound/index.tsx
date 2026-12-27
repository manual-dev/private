import { getContext } from '#context'
import Shell from '../Shell/index.tsx'
import * as css from './style.css'

export const route = '/*'

export default () => {
  getContext().statusCode = 404

  return (
    <Shell>
      <h1>page not found</h1>
      <p>there is no page at this address.</p>
      <p>
        <a
          class={css.link}
          href='/'
        >
          return to dforum
        </a>
      </p>
    </Shell>
  )
}
