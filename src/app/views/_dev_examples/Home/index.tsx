import * as browser from './browser.ts'
import copy from './copy.ts'
import * as css from './style.css'

export const route = '/home'

export default () => {
  return (
    <>
      <h1 class={css.title}>{copy.title}</h1>
      <p>{copy.description}</p>
      <p>
        <a href='/api-demo'>{copy.api}</a>
      </p>
      <p>
        <a href='/live'>{copy.live}</a>
      </p>
      <p>
        <a href='/database'>{copy.database}</a>
      </p>
      <p>
        <a href='/assets'>{copy.assets}</a>
      </p>
      <p>
        <a href='/uploads-demo'>try uploads</a>
      </p>
      <p>
        <a href='/images-demo'>try screen-aware images</a>
      </p>
      <p>
        <a href='/rqlite-demo'>try rqlite playground</a>
      </p>
      <button onclick={browser.party}>{copy.party}</button>
      {copy.markdown}
      <textarea oninput={browser.renderPreview} />
      <div />
    </>
  )
}
