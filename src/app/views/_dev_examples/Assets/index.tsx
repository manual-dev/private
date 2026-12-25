import { Image } from '#ui'
import copy from './copy.ts'
import * as css from './style.css'

import poster from '/public/poster.svg'

export const route = '/assets'

export default () => (
  <article class={css.root}>
    <h1>{copy.title}</h1>
    <p>{copy.description}</p>
    <Image
      class={css.poster}
      src={poster}
      alt={copy.imageAlt}
    />
    <section class={css.pattern}>
      <h2>{copy.backgroundTitle}</h2>
      <p>{copy.backgroundDescription}</p>
    </section>
  </article>
)
