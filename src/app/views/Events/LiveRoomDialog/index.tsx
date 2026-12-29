import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function LiveRoomDialog() {
  return (
    <div
      class={css.modalScrim}
      id='ev-room-modal'
      onclick={browser.dismissModal}
      onload={browser.setupLiveRoomDialog}
      hidden
    >
      <div
        class={css.modal}
        role='dialog'
        aria-modal='true'
        aria-labelledby='ev-room-heading'
      >
        <header class={css.modalHead}>
          <h2 id='ev-room-heading'>Join room</h2>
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
          <div class={css.roomStage} id='ev-room-stage'>
            <div class={css.roomAvatar} id='ev-room-avatar'>
              You
            </div>
            <p id='ev-room-status'>
              Mic and camera start off by default.
            </p>
          </div>
          <div class={css.roomControls}>
            <button
              type='button'
              class={css.ctrlBtn}
              id='ev-room-mic-btn'
              aria-pressed='false'
              onclick={browser.toggleRoomMic}
            >
              <Icon name='microphone-slash' size={15} />
              <span>Mic off</span>
            </button>
            <button
              type='button'
              class={css.ctrlBtn}
              id='ev-room-cam-btn'
              aria-pressed='false'
              onclick={browser.toggleRoomCam}
            >
              <Icon name='video-camera-slash' size={15} />
              <span>Cam off</span>
            </button>
            <button
              type='button'
              class={css.ctrlBtn}
              id='ev-room-audio-btn'
              data-active='true'
              aria-pressed='true'
              onclick={browser.toggleRoomAudio}
            >
              <Icon name='speaker-high' size={15} />
              <span>Audio-only</span>
            </button>
            <button
              type='button'
              class={css.ctrlBtn}
              id='ev-room-cap-btn'
              data-active='true'
              aria-pressed='true'
              onclick={browser.toggleRoomCaptions}
            >
              <Icon name='closed-captioning' size={15} />
              <span>Captions on</span>
            </button>
          </div>
        </div>
        <footer class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            onclick={browser.closeModal}
          >
            Cancel
          </button>
          <button
            type='button'
            class={css.primaryBtn}
            id='ev-room-enter-btn'
            onclick={browser.enterRoom}
          >
            Enter room
          </button>
        </footer>
      </div>
    </div>
  )
}
