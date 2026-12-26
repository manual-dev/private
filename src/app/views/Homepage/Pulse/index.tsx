import * as browser from '../browser.ts'
import * as parentCss from '../style.css'
import { PULSE_ITEMS } from './data.ts'
import * as css from './style.css'

export function Pulse() {
  return (
    <section class={css.streamSection} aria-label='Recent updates'>
      <div class={css.hssHead}>
        <span class={parentCss.label}>Chronological pulse</span>
        <span class={css.hssCount} id='home-pulse-count'>
          {PULSE_ITEMS.length} updates
        </span>
      </div>

      <div class={css.pulseList} id='home-pulse-list'>
        {PULSE_ITEMS.map((item) => (
          <article
            class={
              item.image
                ? `${css.pulseRow} ${css.hasMedia}`
                : css.pulseRow
            }
            data-pulse-id={item.id}
            data-pulse-group={item.group}
            data-pulse-title={item.title}
            data-pulse-app={item.app}
            data-pulse-href={item.href}
          >
            <div class={css.prMain}>
              <div class={css.prTop}>
                <a href={item.appHref} class={css.prApp}>
                  {item.app}
                </a>
                <span class={css.prDot} aria-hidden='true'>
                  ·
                </span>
                <span>{item.meta}</span>
                {item.statusTag ? (
                  <span
                    class={`${parentCss.statusPill} ${parentCss[item.statusTag.tone] ?? ''}`}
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

              {item.progress ? (
                <div
                  class={css.prProg}
                  aria-label={`${item.progress}% read`}
                >
                  <i style={`width:${item.progress}%`} />
                </div>
              ) : null}

              <div class={css.prFoot}>
                <span class={css.prAuthor}>
                  <img
                    src={item.avatar}
                    alt=''
                    class={
                      item.illus
                        ? `${css.prAvatar} ${parentCss.illus}`
                        : css.prAvatar
                    }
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
                    type='button'
                    class={css.prSaveBtn}
                    data-home-save={item.id}
                    aria-pressed='false'
                    aria-label={`Save ${item.title}`}
                    onclick={browser.toggleSaved}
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
              <a href={item.href} class={css.prThumb}>
                <img src={item.image} alt='' loading='lazy' />
              </a>
            ) : null}
          </article>
        ))}
      </div>

      <p class={css.pulseEmpty} id='home-pulse-empty' hidden>
        No updates match that filter.
      </p>
    </section>
  )
}
