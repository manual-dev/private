import { Image } from '#ui'
import m from './messages.ts'

import poster from '/public/poster.svg'

export const route = '/assets'

export default () => (
  <article class='asset-demo'>
    <h1>{m.title}</h1>
    <p>{m.description}</p>
    <Image
      class='poster'
      src={poster}
      alt={m.imageAlt}
    />
    <section class='pattern'>
      <h2>{m.backgroundTitle}</h2>
      <p>{m.backgroundDescription}</p>
    </section>
  </article>
)
