import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function QrPassDialog() {
  return (
    <div
      class={css.modalScrim}
      id='ev-pass-modal'
      onclick={browser.dismissModal}
      onload={browser.setupQrPassDialog}
      hidden
    >
      <div
        class={css.modal}
        role='dialog'
        aria-modal='true'
        aria-labelledby='ev-pass-heading'
      >
        <header class={css.modalHead}>
          <h2 id='ev-pass-heading'>Check-in pass</h2>
          <button
            type='button'
            class={css.iconBtn}
            data-size='sm'
            aria-label='Close'
            onclick={browser.closeModal}
          >
            <Icon name='x' size={15} />
          </button>
        </header>
        <div class={css.modalBody}>
          <p class={css.passMeta} id='ev-pass-meta' />
          <div class={css.qrShell} id='ev-qr-shell' />
          <div class={css.passCodeRow}>
            <code id='ev-pass-code' />
            <button
              type='button'
              class={css.ghostBtn}
              data-size='sm'
              id='ev-pass-copy-btn'
              onclick={browser.copyPassCode}
            >
              <Icon name='copy' size={13} />
              <span>Copy</span>
            </button>
          </div>
          <p class={css.fieldHint}>
            Generated locally in your browser — works offline with
            no external QR service.
          </p>
        </div>
        <footer class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            id='ev-pass-dl-btn'
            onclick={browser.downloadPass}
          >
            <Icon name='download-simple' size={14} />
            <span>Download SVG</span>
          </button>
          <button
            type='button'
            class={css.primaryBtn}
            onclick={browser.closeModal}
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  )
}
