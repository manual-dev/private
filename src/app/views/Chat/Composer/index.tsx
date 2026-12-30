import { Form, Icon } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function Composer({ convId }: { convId: string }) {
  const activeConv = await api.getComposerConv(convId)
  if (!activeConv) {
    return null
  }

  return (
    <div class={css.composerDock}>
      <div
        class={css.typingLine}
        id='ch-typing-line'
      >
        <span
          class={css.typingDots}
          aria-hidden='true'
        >
          <i />
          <i />
          <i />
        </span>
        <span id='ch-typing-text'>{activeConv.typingText ?? ''}</span>
      </div>

      <div
        class={css.slashPop}
        id='ch-slash-pop'
        hidden
      />

      <div
        class={css.draftBar}
        id='ch-draft-bar'
        hidden
      >
        <span id='ch-draft-label' />
        <button
          type='button'
          id='ch-draft-cancel'
          aria-label='Cancel draft mode'
          onclick={browser.cancelDraftMode}
        >
          <Icon
            name='x'
            size={13}
          />
        </button>
      </div>

      <Form
        action={api.sendChatMessage}
        class={css.composerBox}
      >
        <input
          type='hidden'
          name='convId'
          value={activeConv.id}
        />
        <input
          type='hidden'
          name='isDecision'
          id='ch-composer-decision'
          value='false'
        />
        <div
          id='ch-media-row'
          class={css.draftBar}
          hidden
        >
          <input
            id='ch-media-url'
            name='mediaUrl'
            type='url'
            placeholder='Paste image URL (https://…)'
            aria-label='Image URL'
            class={css.mediaInput}
          />
          <input
            id='ch-media-caption'
            name='mediaCaption'
            type='text'
            placeholder='Caption (optional)'
            aria-label='Image caption'
            class={css.mediaCaptionInput}
          />
        </div>
        <textarea
          id='ch-composer-input'
          name='text'
          rows={1}
          placeholder={`Message #${activeConv.name}…`}
          aria-label='Message input'
          required
          onkeydown={browser.handleComposerKeydown}
        />
        <div class={css.compFoot}>
          <div class={css.compTools}>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-photo'
              aria-pressed='false'
              title='Attach image URL'
              aria-label='Attach image URL'
              onclick={browser.toggleMediaAttachment}
            >
              <Icon
                name='image'
                size={15}
              />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-code'
              title='Insert inline code'
              aria-label='Insert inline code'
              onclick={browser.insertCode}
            >
              <Icon
                name='code'
                size={15}
              />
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
              <Icon
                name='check-circle'
                size={15}
              />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-poll'
              title='Create a poll (/poll)'
              aria-label='Create a poll'
              onclick={browser.openPollModal}
            >
              <Icon
                name='funnel'
                size={15}
              />
            </button>
            <button
              type='button'
              class={css.toolBtn}
              id='ch-tool-emoji'
              title='Insert emoji'
              aria-label='Insert emoji'
              onclick={browser.openEmojiPicker}
            >
              <Icon
                name='smiley'
                size={15}
              />
            </button>
          </div>

          <div class={css.compRight}>
            <span class={css.compHint}>
              Enter to send · / commands
            </span>
            <button
              type='submit'
              class={css.sendBtn}
              id='ch-send-btn'
              aria-label='Send message'
            >
              <span>Send</span>
              <Icon
                name='arrow-up'
                size={13}
              />
            </button>
          </div>
        </div>
      </Form>
    </div>
  )
}
