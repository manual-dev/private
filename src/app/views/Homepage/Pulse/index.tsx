import { Avatar } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface PulseQueryState {
  filter: 'all' | 'talk' | 'read' | 'gather' | 'editions'
  q: string
}

export async function Pulse({
  query = { filter: 'all', q: '' }
}: {
  query?: PulseQueryState
}) {
  const [allItems, savedIds] = await Promise.all([
    api.listPulseItems(),
    api.listHomeSavedIds()
  ])
  const needle = query.q.trim().toLowerCase()
  const items = allItems.filter((item) => {
    if (query.filter !== 'all' && item.group !== query.filter) {
      return false
    }
    if (needle) {
      const hay =
        `${item.app} ${item.title} ${item.excerpt} ${item.author} ${item.meta}`.toLowerCase()
      if (!hay.includes(needle)) {
        return false
      }
    }
    return true
  })

  return (
    <section
      class={css.streamSection}
      aria-label='Recent updates'
    >
      <div class={css.hssHead}>
        <span class={css.label}>Chronological pulse</span>
        <span
          class={css.hssCount}
          id='home-pulse-count'
        >
          {items.length} {items.length === 1 ? 'update' : 'updates'}
        </span>
      </div>

      <div
        class={css.pulseList}
        id='home-pulse-list'
      >
        {items.map((item) => (
          <article
            class={css.pulseRow}
            data-has-media={item.image ? 'true' : undefined}
            data-pulse-id={item.id}
            data-pulse-group={item.group}
            data-pulse-title={item.title}
            data-pulse-app={item.app}
            data-pulse-href={item.href}
          >
            <div class={css.prMain}>
              <div class={css.prTop}>
                <a
                  href={item.appHref}
                  class={css.prApp}
                >
                  {item.app}
                </a>
                <span
                  class={css.prDot}
                  aria-hidden='true'
                >
                  ·
                </span>
                <span>{item.meta}</span>
                {item.statusTag ? (
                  <span
                    class={css.statusPill}
                    data-tone={item.statusTag.tone}
                  >
                    {item.statusTag.label}
                  </span>
                ) : null}
                <time class={css.prTime}>{item.time}</time>
              </div>

              <h3>
                <a href={item.href}>{item.title}</a>
              </h3>

              <p>{item.excerpt}</p>

              <div class={css.prFoot}>
                <span class={css.prAuthor}>
                  <Avatar
                    src={item.avatar}
                    alt=''
                    class={css.prAvatar}
                    data-illus={item.illus ? 'true' : undefined}
                  />
                  <span>{item.author}</span>
                </span>

                <div class={css.prActions}>
                  {typeof item.audioTrack === 'number' ? (
                    <button
                      type='button'
                      class={css.prActBtn}
                      data-home-play={String(item.audioTrack)}
                      title='Play in audio dock'
                      onclick={browser.playTrack}
                    >
                      ▶ Listen
                    </button>
                  ) : null}
                  <button
                    action={api.toggleHomeSaved}
                    data={{ itemId: item.id }}
                    class={css.prSaveBtn}
                    aria-pressed={
                      savedIds.has(item.id) ? 'true' : 'false'
                    }
                    aria-label={`Save ${item.title}`}
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.8'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {item.image ? (
              <a
                href={item.href}
                class={css.prThumb}
              >
                <img
                  src={item.image}
                  alt=''
                  loading='lazy'
                />
              </a>
            ) : null}
          </article>
        ))}
      </div>

      <p
        class={css.pulseEmpty}
        id='home-pulse-empty'
        hidden={items.length > 0}
      >
        No updates match that filter.
      </p>
    </section>
  )
}
