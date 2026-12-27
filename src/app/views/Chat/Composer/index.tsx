import { Icon } from '#ui'
import { CURRENT_USER_ID, MEMBERS } from '../members.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { ChatConversation } from '../types.ts'
interface ComposerProps {
  activeConv: ChatConversation
}

export function Composer({ activeConv }: ComposerProps) {
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  return (
    <div class={css.composerDock}>
      <div class={css.typingLine} id='ch-typing-line'>
        <span class={css.typingDots} aria-hidden='true'>
          <i />
          <i />
          <i />
        </span>
        <span id='ch-typing-text'>{activeConv.typingText ?? ''}</span>
      </div>

      <div class={css.slashPop} id='ch-slash-pop' hidden />

      <div class={css.draftBar} id='ch-draft-bar' hidden>
        <span id='ch-draft-label' />
        <button
          type='button'
          id='ch-draft-cancel'
          aria-label='Cancel draft mode'
          onclick={browser.cancelDraftMode}
        >
          <Icon name='x' size={13} />
        </button>
      </div>

      <div class={css.composerBox}>
        <textarea
          id='ch-composer-input'
          rows={1}
          placeholder={`Message #${activeConv.name}…`}
          aria-label='Message input'
          onkeydown={browser.handleComposerKeydown}
        />
        <div class={css.compFoot}>
          <div class={css.compTools}>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-photo'
              title='Share sample frame'
              aria-label='Attach sample photo'
              onclick={browser.attachSamplePhoto}
            >
              <Icon name='image' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-code'
              title='Insert inline code'
              aria-label='Insert inline code'
              onclick={browser.insertCode}
            >
              <Icon name='code' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-decision'
              aria-pressed='false'
              title='Mark message as a decision (/decision)'
              aria-label='Mark message as decision'
              onclick={browser.toggleDecisionMode}
            >
              <Icon name='check-circle' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-poll'
              title='Create a poll (/poll)'
              aria-label='Create a poll'
              onclick={browser.openPollModal}
            >
              <Icon name='funnel' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-emoji'
              title='Insert emoji'
              aria-label='Insert emoji'
              onclick={browser.openEmojiPicker}
            >
              <Icon name='smiley' size={15} />
            </button>
          </div>

          <div class={css.compRight}>
            <span class={css.compHint}>
              Enter to send · / commands
            </span>
            <button
              type='button'
              class={css.sendBtn}
              id='ch-send-btn'
              aria-label='Send message'
              onclick={browser.sendMessage}
            >
              <span>Send</span>
              <Icon name='arrow-up' size={13} />
            </button>
          </div>
        </div>
      </div>

      <template id='ch-msg-draft-template'>
        <article class={css.draftMsg} data-msg-id='draft'>
          <img src={me.avatar} alt={me.name} referrerpolicy='no-referrer' />
          <div>
            <strong>{me.name}</strong>
            <p data-draft-body='true' />
          </div>
        </article>
      </template>
    </div>
  )
}
