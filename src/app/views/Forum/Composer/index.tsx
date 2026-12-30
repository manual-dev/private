import { getContext } from '#context'
import { Avatar, Form, Icon } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import { PreviewPane, PreviewTabs } from './Preview/index.tsx'
import * as css from './style.css'
import { ComposerToolbar } from './Toolbar/index.tsx'

export async function Composer() {
  const threadId = getContext().params?.id ?? ''
  const currentUser = await api.getForumComposerUser()

  if (!currentUser) {
    return null
  }

  return (
    <Form
      action={api.postReply}
      class={css.composer}
      id='fr-composer'
      aria-label='Write a reply'
      onload={browser.setupComposer}
    >
      <input
        type='hidden'
        name='threadId'
        value={threadId}
      />
      <input
        type='hidden'
        name='parentId'
        id='fr-reply-parent-id'
        value=''
      />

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
          <Avatar
            src={currentUser.avatar}
            alt={currentUser.name}
            class={css.memberPortrait}
          />
          <span>
            Reply as <strong>{currentUser.name}</strong>
          </span>
        </div>

        <ComposerToolbar />
        <PreviewTabs />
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

      <PreviewPane />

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
