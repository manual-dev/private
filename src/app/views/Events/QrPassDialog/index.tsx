import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader
} from '#sense'
import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function QrPassDialog() {
  return (
    <Dialog
      id='ev-pass-modal'
      labelledBy='ev-pass-heading'
      sm
      onload={browser.setupQrPassDialog}
    >
      <DialogHeader
        titleId='ev-pass-heading'
        title='Check-in pass'
      />
      <DialogBody>
        <p
          class={css.passMeta}
          id='ev-pass-meta'
        />
        <div
          class={css.qrShell}
          id='ev-qr-shell'
        />
        <div class={css.passCodeRow}>
          <code id='ev-pass-code' />
          <Button
            type='button'
            ghost
            sm
            id='ev-pass-copy-btn'
            onclick={browser.copyPassCode}
          >
            <Icon
              name='copy'
              size={13}
            />
            <span>Copy</span>
          </Button>
        </div>
        <p class={css.fieldHint}>
          Generated locally in your browser — works offline with no
          external QR service.
        </p>
      </DialogBody>
      <DialogFooter>
        <Button
          type='button'
          ghost
          sm
          id='ev-pass-dl-btn'
          onclick={browser.downloadPass}
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Download SVG</span>
        </Button>
        <Button
          type='button'
          primary
          sm
          onclick={browser.closeModal}
        >
          Done
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
