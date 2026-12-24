import * as browser from './browser.ts'
import m from './messages.ts'
import * as css from './style.css'

export const route = '/home'

export default () => {
  return (
    <>
      <h1 class={css.title}>{m.title}</h1>
      <p>{m.description}</p>
      <p>
        <a href='/api-demo'>{m.api}</a>
      </p>
      <p>
        <a href='/live'>{m.live}</a>
      </p>
      <p>
        <a href='/database'>{m.database}</a>
      </p>
      <p>
        <a href='/assets'>{m.assets}</a>
      </p>
      <p>
        <a href='/uploads-demo'>try uploads</a>
      </p>
      <p>
        <a href='/translations'>{m.translations}</a>
      </p>
      <button onclick={browser.party}>{m.party}</button>
      {m.markdown}
      <textarea oninput={browser.renderPreview} />
      <div />
    </>
  )
}
