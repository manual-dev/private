import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from '#sense'
import { Form } from '#ui'
import * as api from './api.ts'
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

export function StreamUrlDialog({
  activeRoomId
}: {
  activeRoomId: string
}) {
  return (
    <Dialog
      id='hg-yt-link-modal'
      labelledBy='hg-ytm-heading'
      md
      onload={browser.setupStreamUrlDialog}
    >
      <DialogHeader
        titleId='hg-ytm-heading'
        title='Set screening stream'
      />
      <Form
        action={api.updateHangoutStream}
        class={css.modalForm}
        id='hg-yt-link-form'
      >
        <DialogBody>
          <input
            type='hidden'
            name='roomId'
            value={activeRoomId}
          />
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
          <div
            class={css.ytPreview}
            id='hg-yt-parse-preview'
          >
            Paste any YouTube watch, live, embed, or share URL.
          </div>
          <div>
            <span class={css.fieldSub}>Curated presets</span>
            <div
              class={css.presets}
              id='hg-yt-presets'
            >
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
        </DialogBody>
        <DialogFooter>
          <Button
            type='button'
            ghost
            sm
            onclick={browser.closeStreamUrlModal}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            primary
            sm
          >
            Update stream
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
