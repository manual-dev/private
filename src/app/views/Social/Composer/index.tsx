import { Avatar, Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const MAX_POST_LENGTH = 280
const RING_RADIUS = 8.5
const RING_CIRCUMFERENCE = Number(
  (2 * Math.PI * RING_RADIUS).toFixed(2)
)

export async function Composer() {
  const currentUser = await api.getCurrentSocialUser()
  if (!currentUser) {
    return null
  }

  return (
    <Form
      action={api.createSocialPost}
      class={css.composer}
      id='soc-inline-composer'
      autocomplete='off'
    >
      <div class={css.spine}>
        <span class={css.avWrap}>
          <Avatar
            src={currentUser.avatar}
            alt={currentUser.name}
            class={css.memberPortrait}
            data-illus={currentUser.illustrated ? 'true' : 'false'}
            loading='lazy'
          />
          {currentUser.online ? (
            <span
              class={css.onlineDot}
              aria-hidden='true'
            />
          ) : null}
        </span>
      </div>

      <div class={css.composerMain}>
        <div class={css.composerField}>
          <textarea
            id='soc-inline-input'
            name='text'
            rows={2}
            maxlength={MAX_POST_LENGTH}
            placeholder='What’s unfolding? Type #topic or @mention naturally…'
            aria-label='Write a note'
            required
          />
          <div
            class={css.autocomplete}
            id='soc-inline-ac'
            role='listbox'
            hidden
          />
        </div>

        <div class={css.composerFoot}>
          <div class={css.composerTools}>
            <button
              type='button'
              class={css.actionIcon}
              data-open-composer='photo'
              title='Add photo with alt text'
              aria-label='Add photo with alt text'
              onclick={browser.openComposeDialog}
            >
              <Icon
                name='image'
                size={17}
              />
            </button>
            <button
              type='button'
              class={css.actionIcon}
              data-open-composer='poll'
              title='Create poll'
              aria-label='Create poll'
              onclick={browser.openComposeDialog}
            >
              <Icon
                name='chart-bar-horizontal'
                size={17}
              />
            </button>
            <button
              type='button'
              class={css.actionIcon}
              data-open-composer='thread'
              title='Start a multi-post thread'
              aria-label='Start a multi-post thread'
              onclick={browser.openComposeDialog}
            >
              <Icon
                name='list-plus'
                size={17}
              />
            </button>
          </div>

          <div class={css.composerSubmitRow}>
            <span
              class={css.charWrap}
              title='Characters remaining'
            >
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
              class={css.postSubmit}
              id='soc-inline-submit'
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </Form>
  )
}
