import * as browser from '../browser.ts'
import * as parentCss from '../style.css'
import * as liveDuoBrowser from './browser.ts'
import * as css from './style.css'

export function LiveDuo() {
  return (
    <section class={css.liveDuo} aria-label='Happening right now'>
      <article class={css.liveCard}>
        <div class={css.lcMedia}>
          <img
            src='https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80'
            alt='Late-Night Lo-Fi Study Theater'
          />
        </div>
        <div class={css.lcBody}>
          <div class={css.lcTop}>
            <span class={`${parentCss.statusPill} ${parentCss.live}`}>
              <i class={parentCss.liveDot} aria-hidden='true' />
              WATCH PARTY
            </span>
            <span class={css.lcMeta}>18 here</span>
          </div>
          <h2>Late-Night Lo-Fi Study Theater</h2>
          <p>
            Quiet desk companion with Maya &amp; crew. Drop in muted
            or leave an emoji.
          </p>
          <div class={css.lcActions}>
            <a href='/hangouts' class={css.btnPrimary}>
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

      <article class={css.liveCard}>
        <div class={css.lcMedia}>
          <img
            src='https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=900&q=80'
            alt='Winter Tape Loops gathering'
          />
        </div>
        <div class={css.lcBody}>
          <div class={css.lcTop}>
            <span class={`${parentCss.statusPill} ${parentCss.accent}`}>
              NEXT EVENT
            </span>
            <span class={css.lcMeta} id='home-event-eta'>
              Tomorrow · 19:00 UTC
            </span>
          </div>
          <h2>Ambient Listening Session: Winter Tape Loops</h2>
          <p>
            Low-bandwidth friendly audio room with gentle piano loops
            and live captions.
          </p>
          <div class={css.lcActions}>
            <button
              type='button'
              class={css.btnPrimary}
              id='home-rsvp-btn'
              aria-pressed='false'
              onclick={liveDuoBrowser.toggleRsvp}
            >
              RSVP going
            </button>
            <a href='/events' class={css.btnGhost}>
              Event details →
            </a>
          </div>
        </div>
      </article>
    </section>
  )
}
