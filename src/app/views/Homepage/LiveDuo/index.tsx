import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function LiveDuo() {
  const { room, event } = await api.getLiveDuoData()

  return (
    <section
      class={css.liveDuo}
      aria-label='Happening right now'
    >
      {room ? (
        <article class={css.liveCard}>
          <div class={css.lcMedia}>
            <img
              src={room.thumb}
              alt={room.name}
            />
          </div>
          <div class={css.lcBody}>
            <div class={css.lcTop}>
              <span
                class={css.statusPill}
                data-tone='live'
              >
                <i
                  class={css.liveDot}
                  aria-hidden='true'
                />
                WATCH PARTY
              </span>
              <span class={css.lcMeta}>{room.viewerCount} here</span>
            </div>
            <h2>{room.name}</h2>
            <p>{room.desc}</p>
            <div class={css.lcActions}>
              <a
                href={`/hangouts/${encodeURIComponent(room.id)}`}
                class={css.btnPrimary}
              >
                Join room →
              </a>
              <button
                type='button'
                class={css.btnGhost}
                data-home-play='0'
                onclick={browser.playTrack}
              >
                ▶ Listen
              </button>
            </div>
          </div>
        </article>
      ) : null}

      {event ? (
        <article class={css.liveCard}>
          <div class={css.lcMedia}>
            <img
              src={event.image}
              alt={event.title}
            />
          </div>
          <div class={css.lcBody}>
            <div class={css.lcTop}>
              <span
                class={css.statusPill}
                data-tone='accent'
              >
                NEXT EVENT
              </span>
              <span
                class={css.lcMeta}
                id='home-event-eta'
              >
                {new Date(event.startIso).toLocaleDateString(
                  'en-US',
                  {
                    month: 'short',
                    day: 'numeric'
                  }
                )}
              </span>
            </div>
            <h2>{event.title}</h2>
            <p>{event.desc}</p>
            <div class={css.lcActions}>
              <button
                action={api.toggleEventRsvp}
                data={{ eventId: event.id }}
                class={css.btnPrimary}
                id='home-rsvp-btn'
                aria-pressed={event.going ? 'true' : 'false'}
              >
                {event.going ? 'Going ✓' : 'RSVP going'}
              </button>
              <a
                href={`/events/${encodeURIComponent(event.id)}`}
                class={css.btnGhost}
              >
                Event details →
              </a>
            </div>
          </div>
        </article>
      ) : null}
    </section>
  )
}
