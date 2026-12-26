import { Icon } from '#ui'
import { CURRENT_USER_ID, MEMBERS } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Composer() {
  const currentUser = MEMBERS[CURRENT_USER_ID]

  return (
    <section
      class={css.composer}
      id='fr-composer'
      aria-label='Write a reply'
    >
      <div
        class={css.quoteBanner}
        id='fr-quote-banner'
        hidden
      >
        <Icon
          name='quotes'
          size={13}
        />
        <span id='fr-quote-label'>Quoting</span>
        <button
          type='button'
          class={css.quoteDismiss}
          id='fr-quote-dismiss'
          aria-label='Remove quote'
        >
          <Icon
            name='x'
            size={12}
          />
        </button>
      </div>

      <div class={css.compTop}>
        <div class={css.compWho}>
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            class={`${parentCss.avatar} ${parentCss.xs}`}
          />
          <span>
            Reply as <strong>{currentUser.name}</strong>
          </span>
        </div>

        <div class={css.compTools}>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='**'
            title='Bold'
            aria-label='Bold'
          >
            B
          </button>
          <button
            type='button'
            class={`${css.toolBtn} ${css.italic}`}
            data-md-wrap='*'
            title='Italic'
            aria-label='Italic'
          >
            I
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='`'
            title='Inline code'
            aria-label='Inline code'
          >
            <Icon
              name='code'
              size={13}
            />
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-prefix='> '
            title='Blockquote'
            aria-label='Blockquote'
          >
            <Icon
              name='quotes'
              size={13}
            />
          </button>
        </div>

        <div
          class={css.compTabs}
          role='tablist'
        >
          <button
            type='button'
            class={css.ctBtn}
            data-comp-mode='write'
            data-active='true'
          >
            Write
          </button>
          <button
            type='button'
            class={css.ctBtn}
            data-comp-mode='preview'
          >
            Preview
          </button>
        </div>
      </div>

      <div class={css.compField}>
        <textarea
          id='fr-reply-input'
          rows={4}
          placeholder='Add to the discussion… type @ to mention, # to link a thread, or markdown.'
          aria-label='Reply text'
        />
        <div
          class={css.autocomplete}
          id='fr-reply-ac'
          hidden
        />
      </div>

      <div
        class={`${css.replyPreview} ${parentCss.prose}`}
        id='fr-reply-preview'
        hidden
      />

      <footer class={css.compFoot}>
        <span class={css.compHint}>
          Ctrl/Cmd + Enter to post · @mention · #thread
        </span>
        <button
          type='button'
          class={parentCss.submitBtn}
          id='fr-post-reply'
        >
          Post reply
        </button>
      </footer>
    </section>
  )
}
