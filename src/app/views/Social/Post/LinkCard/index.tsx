import { Icon } from '#ui'
import * as css from './style.css'

export interface LinkCardData {
  href: string
  domain: string
  title: string
  excerpt: string
  meta: string
  image: string
}

export function LinkCard({ link }: { link?: LinkCardData }) {
  if (!link) {
    return null
  }

  return (
    <a
      href={link.href}
      class={css.linkCard}
    >
      <div class={css.linkThumb}>
        <img
          src={link.image}
          alt={link.title}
          loading='lazy'
        />
      </div>
      <div class={css.linkBody}>
        <span class={css.linkDomain}>
          {link.domain}
          <Icon
            name='arrow-up-right'
            size={12}
          />
        </span>
        <strong class={css.linkTitle}>{link.title}</strong>
        <p class={css.linkExcerpt}>{link.excerpt}</p>
        <span class={css.linkMeta}>{link.meta}</span>
      </div>
    </a>
  )
}
