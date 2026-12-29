import { Form, Icon } from '#ui'
import { updateHangoutStream } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const YT_PRESETS = [
  { label: 'Lofi Girl — Study Radio', id: 'jfKfPfyJRdk' },
  { label: 'Synthwave Radio', id: 'MVPTGNGiI-4' },
  { label: 'Sleep Beats — Ambient', id: 'DWcJFNfaw9c' },
  { label: 'NASA ISS 4K Reel', id: 'ouv1Un1F36A' },
  { label: 'Shibuya → Shinjuku 4K', id: 'bBjLvtI_25I' },
  { label: 'Cosmos Laundromat', id: 'fZDPckGn8Jk' }
]

export function StreamUrlDialog({ activeRoomId }: { activeRoomId: string }) {
  return (
    <div
      class={css.modalBackdrop}
      id='hg-yt-link-modal'
      hidden
      role='dialog'
      aria-modal='true'
      aria-labelledby='hg-ytm-heading'
      onload={browser.setupStreamUrlDialog}
    >
      <Form
        action={updateHangoutStream}
        class={css.modalBox}
        id='hg-yt-link-form'
      >
        <input type='hidden' name='roomId' value={activeRoomId} />
        <div class={css.modalHead}>
          <h3 id='hg-ytm-heading'>Set screening stream</h3>
          <button
            type='button'
            class={css.iconBtn}
            data-action='close-yt-modal'
            aria-label='Close'
            onclick={browser.closeStreamUrlModal}
          >
            <Icon name='x' size={16} />
          </button>
        </div>
        <div class={css.modalBody}>
          <label class={css.field}>
            <span>YouTube watch, live, or share link</span>
            <input
              id='hg-yt-url-input'
              name='ytUrl'
              type='text'
              placeholder='https://www.youtube.com/watch?v=…'
              required
            />
          </label>
          <div class={css.ytPreview} id='hg-yt-parse-preview'>
            Paste any YouTube watch, live, embed, or share URL.
          </div>
          <div>
            <span class={css.fieldSub}>Curated presets</span>
            <div class={css.presets} id='hg-yt-presets'>
              {YT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type='button'
                  data-preset-url={`https://www.youtube.com/watch?v=${preset.id}`}
                  onclick={browser.pickPreset}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <label class={css.field}>
            <span>Intermission note</span>
            <input
              id='hg-yt-note-input'
              name='intermissionNote'
              type='text'
              placeholder='Short note shown when screening pauses'
            />
          </label>
          <label class={css.toggleRow}>
            <span>Use privacy-enhanced youtube-nocookie.com</span>
            <input
              type='checkbox'
              id='hg-yt-nocookie-chk'
              name='nocookie'
              checked
            />
          </label>
        </div>
        <div class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            data-action='close-yt-modal'
            onclick={browser.closeStreamUrlModal}
          >
            Cancel
          </button>
          <button type='submit' class={css.primaryBtn}>
            Update stream
          </button>
        </div>
      </Form>
    </div>
  )
}
