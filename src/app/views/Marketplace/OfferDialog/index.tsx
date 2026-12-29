import { Form, Icon } from '#ui'
import { submitMarketplaceOffer } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function OfferDialog() {
  return (
    <div
      class={css.modalScrim}
      id='mk-offer-modal'
      onclick={browser.dismissModal}
      onload={browser.setupOfferDialog}
      hidden
    >
      <Form
        action={submitMarketplaceOffer}
        class={css.modal}
        id='mk-offer-form'
        role='dialog'
        aria-modal='true'
        aria-labelledby='mk-offer-title'
        onsubmit={browser.closeModal}
      >
        <header class={css.modalHead}>
          <h2 id='mk-offer-title'>Make an offer</h2>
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
          <input type='hidden' name='listingId' id='mk-offer-listing-id' value='' />
          <input type='hidden' name='kind' id='mk-offer-kind' value='offer' />
          <p class={css.offerSub} id='mk-offer-sub' />
          <label class={css.field} id='mk-offer-amt-wrap'>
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
              maxLength={400}
              required
              placeholder='Available to meet in the courtyard this weekend…'
            />
          </label>
        </div>
        <footer class={css.modalFoot}>
          <button
            type='button'
            class={css.ghostBtn}
            onclick={browser.closeModal}
          >
            Cancel
          </button>
          <button type='submit' class={css.primaryBtn}>
            Send
          </button>
        </footer>
      </Form>
    </div>
  )
}
