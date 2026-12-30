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

export function OfferDialog() {
  return (
    <Dialog
      id='mk-offer-modal'
      labelledBy='mk-offer-title'
      sm
      onload={browser.setupOfferDialog}
    >
      <DialogHeader
        titleId='mk-offer-title'
        title='Make an offer'
      />
      <Form
        action={api.submitMarketplaceOffer}
        class={css.modalForm}
        id='mk-offer-form'
        onsubmit={browser.closeModal}
      >
        <DialogBody>
          <input
            type='hidden'
            name='listingId'
            id='mk-offer-listing-id'
            value=''
          />
          <input
            type='hidden'
            name='kind'
            id='mk-offer-kind'
            value='offer'
          />
          <p
            class={css.offerSub}
            id='mk-offer-sub'
          />
          <label
            class={css.field}
            id='mk-offer-amt-wrap'
          >
            <span>Offer amount (USD)</span>
            <input
              id='mk-offer-amount'
              name='amountUsd'
              type='number'
              min='1'
              max='50000'
            />
          </label>
          <label class={css.field}>
            <span id='mk-offer-note-lbl'>Message to seller</span>
            <textarea
              id='mk-offer-note'
              name='text'
              rows={3}
              maxlength={400}
              required
              placeholder='Available to meet in the courtyard this weekend…'
            />
          </label>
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
            type='submit'
            primary
            sm
          >
            Send
          </Button>
        </DialogFooter>
      </Form>
    </Dialog>
  )
}
