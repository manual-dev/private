import { Icon } from '#ui'
import { CURRENT_USER_ID, MEMBERS } from '../ContextPane/data.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function Composer() {
  const currentUser = MEMBERS[CURRENT_USER_ID]

  return (
    <section
      class={css.composer}
      id='fr-composer'
      aria-label='Write a reply'
      onload={browser.setupComposer}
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
          onclick={browser.dismissQuote}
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
            class={css.avatar}
            data-size='xs'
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
            onclick={browser.applyMarkdownTool}
          >
            B
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-variant='italic'
            data-md-wrap='*'
            title='Italic'
            aria-label='Italic'
            onclick={browser.applyMarkdownTool}
          >
            I
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='`'
            title='Inline code'
            aria-label='Inline code'
            onclick={browser.applyMarkdownTool}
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
            onclick={browser.applyMarkdownTool}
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
            onclick={browser.switchMode}
          >
            Write
          </button>
          <button
            type='button'
            class={css.ctBtn}
            data-comp-mode='preview'
            onclick={browser.switchMode}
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
          onkeydown={browser.handleComposerKeydown}
        />
        <div
          class={css.autocomplete}
          id='fr-reply-ac'
          hidden
        />
      </div>

      <div
        class={css.replyPreview}
        id='fr-reply-preview'
        hidden
      />

      <footer class={css.compFoot}>
        <span class={css.compHint}>
          Ctrl/Cmd + Enter to post · @mention · #thread
        </span>
        <button
          type='button'
          class={css.submitBtn}
          id='fr-post-reply'
          onclick={browser.submitReply}
        >
          Post reply
        </button>
      </footer>

      <template id='fr-reply-draft-template'>
        <article class={css.draftReply} data-node='true'>
          <div class={css.draftMeta}>
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              class={css.avatar}
              data-size='xs'
            />
            <strong>{currentUser.name}</strong>
            <span>Just now</span>
          </div>
          <div class={css.replyPreview} data-draft-prose='true' />
        </article>
      </template>
    </section>
  )
}
