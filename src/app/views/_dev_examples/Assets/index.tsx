import { Image } from '#ui'
import m from './messages.ts'
import * as css from './style.css'

import poster from '/public/poster.svg'

export const route = '/assets'

export default () => (
  <article class={css.root}>
    <h1>{m.title}</h1>
    <p>{m.description}</p>
    <Image
      class={css.poster}
      src={poster}
      alt={m.imageAlt}
    />
    <section class={css.pattern}>
      <h2>{m.backgroundTitle}</h2>
      <p>{m.backgroundDescription}</p>
    </section>
  </article>
)
