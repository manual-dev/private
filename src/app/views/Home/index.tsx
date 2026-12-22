import { m } from '#messages'

export const route = '/'

export default () => {
  return (
    <>
      <h1 class='title'>{m.home_title()}</h1>
      <p>{m.home_description()}</p>
      <p>
        <a href='/api-demo'>{m.home_api()}</a>
      </p>
      <p>
        <a href='/live'>{m.home_live()}</a>
      </p>
      <p>
        <a href='/database'>{m.home_database()}</a>
      </p>
      <p>
        <a href='/assets'>{m.home_assets()}</a>
      </p>
      <p>
        <a href='/media-demo'>try media uploads</a>
      </p>
      <p>
        <a href='/translations'>{m.home_translations()}</a>
      </p>
      <button id='party'>{m.home_party()}</button>
      {m.home_markdown()}
      <textarea id='text' />
      <div id='preview' />
    </>
  )
}
