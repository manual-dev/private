import { Form, Icon } from '#ui'
import { forumThreadHref } from '../href.ts'
import {
  addForumReaction,
  createThread,
  getForumOverlaysData
} from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const REACTION_CHOICES = ['☕', '✨', '👍', '💡', '🎯', '🔥']

export async function Overlays() {
  const { channels, threads } = await getForumOverlaysData()

  return (
    <div onload={browser.setupOverlays}>
      <div
        class={css.popover}
        id='fr-react-popover'
        hidden
        role='menu'
        aria-label='Pick a reaction'
      >
        {REACTION_CHOICES.map((emoji) => (
          <button
            type='button'
            class={css.emojiOpt}
            data-pick-emoji={emoji}
            aria-label={`React with ${emoji}`}
            onclick={browser.pickEmoji}
          >
            {emoji}
          </button>
        ))}
      </div>

      <Form action={addForumReaction} id='fr-react-form' hidden>
        <input
          type='hidden'
          name='targetType'
          id='fr-react-target-type'
          value='thread'
        />
        <input
          type='hidden'
          name='targetId'
          id='fr-react-target-id'
          value=''
        />
        <input
          type='hidden'
          name='emoji'
          id='fr-react-emoji'
          value=''
        />
      </Form>

      <div
        class={css.altPopover}
        id='fr-alt-popover'
        hidden
        role='dialog'
        aria-label='Image description'
      >
        <div class={css.altHead}>
          <span>Image description</span>
          <button
            type='button'
            id='fr-alt-close'
            aria-label='Close description'
            onclick={browser.closeAltPopover}
          >
            <Icon
              name='x'
              size={13}
            />
          </button>
        </div>
        <p id='fr-alt-text' />
      </div>

      <div
        class={css.modalBackdrop}
        id='fr-new-thread-modal'
        hidden
        role='dialog'
        aria-modal='true'
        aria-labelledby='fr-nt-heading'
        onclick={browser.handleBackdropClick}
      >
        <Form
          action={createThread}
          class={css.ntBox}
          id='fr-new-thread-form'
        >
          <div class={css.ntHead}>
            <h3 id='fr-nt-heading'>New thread</h3>
            <button
              type='button'
              class={css.ntClose}
              data-action='close-new-thread'
              aria-label='Close modal'
              onclick={browser.closeNewThreadModal}
            >
              <Icon
                name='x'
                size={16}
              />
            </button>
          </div>

          <div class={css.ntBody}>
            <div class={css.ntRow}>
              <label class={css.ntField}>
                <span>Channel</span>
                <select id='fr-nt-channel' name='channel'>
                  {channels.map((c) => (
                    <option value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label class={css.ntField}>
                <span>Format</span>
                <select id='fr-nt-kind' name='kind'>
                  <option value='discussion'>Discussion</option>
                  <option value='question'>Question</option>
                  <option value='rfc'>RFC</option>
                </select>
              </label>
            </div>

            <input
              id='fr-nt-title'
              name='title'
              type='text'
              placeholder='Clear, specific title…'
              required
            />

            <textarea
              id='fr-nt-body'
              name='body'
              rows={5}
              placeholder='Write your post… supports **bold**, `code`, @mentions, and #1496 thread links.'
              required
            />

            <div>
              <button
                type='button'
                class={css.ntAddCode}
                id='fr-nt-add-code'
                onclick={browser.toggleCodeFields}
              >
                <Icon
                  name='code'
                  size={13}
                />
                Attach code snippet
              </button>
            </div>

            <div
              class={css.ntCodeFields}
              id='fr-nt-code-fields'
              hidden
            >
              <input
                id='fr-nt-code-file'
                name='codeFile'
                type='text'
                placeholder='filename.css'
              />
              <textarea
                id='fr-nt-code-body'
                name='codeBody'
                rows={4}
                placeholder='Paste snippet here…'
              />
            </div>
          </div>

          <div class={css.ntFoot}>
            <button
              type='button'
              class={css.ntCancel}
              data-action='close-new-thread'
              onclick={browser.closeNewThreadModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class={css.submitBtn}
            >
              Publish thread
            </button>
          </div>
        </Form>
      </div>

      <div
        class={css.paletteBackdrop}
        id='fr-palette'
        hidden
        role='dialog'
        aria-modal='true'
        aria-label='Command palette'
        onclick={browser.handleBackdropClick}
      >
        <div class={css.paletteBox}>
          <div class={css.palInputRow}>
            <Icon
              name='magnifying-glass'
              size={15}
            />
            <input
              id='fr-palette-input'
              type='text'
              placeholder='Jump to thread, channel, action, or audio…'
              aria-label='Command search'
              oninput={browser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={css.palList}
            id='fr-palette-list'
          >
            {threads.map((thread, idx) => (
              <a
                href={forumThreadHref(thread.id)}
                class={css.palItem}
                data-pal-item='true'
                data-selected={idx === 0 ? 'true' : undefined}
                onclick={browser.closePalette}
              >
                <span>{thread.title}</span>
                <span>
                  {thread.channelLabel} · {thread.num}
                </span>
              </a>
            ))}
            <button
              type='button'
              class={css.palItem}
              data-pal-item='true'
              data-pal-action='new-thread'
              onclick={browser.runPaletteAction}
            >
              <span>New thread</span>
              <span>N</span>
            </button>
            <button
              type='button'
              class={css.palItem}
              data-pal-item='true'
              data-pal-action='focus-mode'
              onclick={browser.runPaletteAction}
            >
              <span>Toggle focus mode</span>
              <span>F</span>
            </button>
            <button
              type='button'
              class={css.palItem}
              data-pal-item='true'
              data-pal-action='jump-solution'
              onclick={browser.runPaletteAction}
            >
              <span>Jump to accepted answer</span>
              <span>H</span>
            </button>
            <button
              type='button'
              class={css.palItem}
              data-pal-item='true'
              data-pal-action='toggle-player'
              onclick={browser.runPaletteAction}
            >
              <span>Play / Pause audio</span>
              <span>Space</span>
            </button>
            <button
              type='button'
              class={css.palItem}
              data-pal-item='true'
              data-pal-action='themes'
              onclick={browser.runPaletteAction}
            >
              <span>Appearance &amp; themes</span>
              <span>T</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
