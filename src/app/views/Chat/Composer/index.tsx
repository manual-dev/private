import { Icon } from '#ui'
import type { ChatConversation } from '../data.ts'
import * as css from '../style.css'

interface ComposerProps {
  activeConv: ChatConversation
}

export function Composer({ activeConv }: ComposerProps) {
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
        />
        <div class={css.compFoot}>
          <div class={css.compTools}>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-photo'
              title='Share sample frame'
              aria-label='Attach sample photo'
            >
              <Icon name='image' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-code'
              title='Insert inline code'
              aria-label='Insert inline code'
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
            >
              <Icon name='check-circle' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-poll'
              title='Create a poll (/poll)'
              aria-label='Create a poll'
            >
              <Icon name='funnel' size={15} />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-emoji'
              title='Insert emoji'
              aria-label='Insert emoji'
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
            >
              <span>Send</span>
              <Icon name='arrow-up' size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
