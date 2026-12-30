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

export function LiveRoomDialog() {
  return (
    <Dialog
      id='ev-room-modal'
      labelledBy='ev-room-heading'
      sm
      onload={browser.setupLiveRoomDialog}
    >
      <DialogHeader
        titleId='ev-room-heading'
        title='Join room'
      />
      <DialogBody>
        <div
          class={css.roomStage}
          id='ev-room-stage'
        >
          <div
            class={css.roomAvatar}
            id='ev-room-avatar'
          >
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
            <Icon
              name='microphone-slash'
              size={15}
            />
            <span>Mic off</span>
          </button>
          <button
            type='button'
            class={css.ctrlBtn}
            id='ev-room-cam-btn'
            aria-pressed='false'
            onclick={browser.toggleRoomCam}
          >
            <Icon
              name='video-camera-slash'
              size={15}
            />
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
            <Icon
              name='speaker-high'
              size={15}
            />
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
            <Icon
              name='closed-captioning'
              size={15}
            />
            <span>Captions on</span>
          </button>
        </div>
      </DialogBody>
      <DialogFooter>
        <Button
          type='button'
          ghost
          sm
          onclick={browser.closeModal}
        >
          Cancel
        </Button>
        <Button
          type='button'
          primary
          sm
          id='ev-room-enter-btn'
          onclick={browser.enterRoom}
        >
          Enter room
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
