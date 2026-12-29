import { Form, Icon } from '#ui'
import { getForumThreadId } from '../query.ts'
import { getForumComposerUser, postReply } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function Composer() {
  const threadId = getForumThreadId()
  const currentUser = await getForumComposerUser()

  if (!currentUser) {
    return null
  }

  return (
    <Form
      action={postReply}
      class={css.composer}
      id='fr-composer'
      aria-label='Write a reply'
    >
      <input type='hidden' name='threadId' value={threadId} />
      <input type='hidden' name='parentId' id='fr-reply-parent-id' value='' />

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
          name='body'
          rows={4}
          placeholder='Add to the discussion… type @ to mention, # to link a thread, or markdown.'
          aria-label='Reply text'
          required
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
          type='submit'
          class={css.submitBtn}
          id='fr-post-reply'
        >
          Post reply
        </button>
      </footer>
    </Form>
  )
}
