import { m } from '#messages'

import poster from '/public/poster.svg'

export const route = '/assets'

export default () => (
  <article class='asset-demo'>
    <h1>{m.assets_title()}</h1>
    <p>{m.assets_description()}</p>
    <img
      class='poster'
      src={poster}
      alt={m.assets_imageAlt()}
    />
    <section class='pattern'>
      <h2>{m.assets_backgroundTitle()}</h2>
      <p>{m.assets_backgroundDescription()}</p>
    </section>
  </article>
)
