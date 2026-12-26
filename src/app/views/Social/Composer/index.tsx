import { Icon } from '#ui'
import * as browser from '../browser.ts'
import * as composerBrowser from './browser.ts'
import type { SocialMember } from '../data.ts'
import { MemberAvatar } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
const MAX_POST_LENGTH = 280
const RING_RADIUS = 8.5
const RING_CIRCUMFERENCE = Number(
  (2 * Math.PI * RING_RADIUS).toFixed(2)
)

export function Composer({
  currentUser
}: {
  currentUser: SocialMember
}) {
  return (
    <form
      class={css.composer}
      id='soc-inline-composer'
      autocomplete='off'
      onsubmit={composerBrowser.submitInlinePost}
    >
      <div class={parentCss.spine}>
        <MemberAvatar member={currentUser} size='md' showOnline />
      </div>

      <div class={css.composerMain}>
        <div class={css.composerField}>
          <textarea
            id='soc-inline-input'
            class={css.composerInput}
            rows={2}
            maxlength={MAX_POST_LENGTH}
            placeholder='What’s unfolding? Type #topic or @mention naturally…'
            aria-label='Write a note'
            oninput={composerBrowser.updateInlineComposer}
            onkeydown={composerBrowser.handleInlineKeydown}
          />
          <div
            class={css.autocomplete}
            id='soc-inline-ac'
            role='listbox'
            hidden
            onclick={composerBrowser.handleAcList}
          />
        </div>

        <div class={css.composerFoot}>
          <div class={parentCss.composerTools}>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-open-composer='photo'
              title='Add photo with alt text'
              aria-label='Add photo with alt text'
              onclick={browser.openComposer}
            >
              <Icon name='image' size={17} />
            </button>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-open-composer='poll'
              title='Create poll'
              aria-label='Create poll'
              onclick={browser.openComposer}
            >
              <Icon name='chart-bar-horizontal' size={17} />
            </button>
            <button
              type='button'
              class={parentCss.iconBtn}
              data-open-composer='thread'
              title='Start a multi-post thread'
              aria-label='Start a multi-post thread'
              onclick={browser.openComposer}
            >
              <Icon name='list-plus' size={17} />
            </button>
          </div>

          <div class={css.composerSubmitRow}>
            <span class={css.charWrap} title='Characters remaining'>
              <svg
                width='20'
                height='20'
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <circle
                  cx='10'
                  cy='10'
                  r={String(RING_RADIUS)}
                  fill='none'
                  stroke='var(--line-strong)'
                  stroke-width='2'
                />
                <circle
                  id='soc-inline-ring'
                  cx='10'
                  cy='10'
                  r={String(RING_RADIUS)}
                  fill='none'
                  stroke='var(--accent)'
                  stroke-width='2'
                  stroke-linecap='round'
                  stroke-dasharray={String(RING_CIRCUMFERENCE)}
                  stroke-dashoffset={String(RING_CIRCUMFERENCE)}
                  transform='rotate(-90 10 10)'
                />
              </svg>
            </span>

            <button
              type='submit'
              class={parentCss.postSubmit}
              id='soc-inline-submit'
              disabled
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
