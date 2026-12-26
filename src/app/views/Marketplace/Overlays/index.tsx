import { Icon } from '#ui'
import * as browser from '../browser.ts'
import * as overlaysBrowser from './browser.ts'
import {
  CATEGORY_META,
  CITIES,
  CONDITION_META,
  MODE_META
} from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
const SPRITE_ICONS = [
  'storefront',
  'shopping-bag',
  'tag',
  'package',
  'truck',
  'arrows-left-right',
  'handshake',
  'shield-check',
  'bookmark-simple',
  'chat-circle',
  'magnifying-glass',
  'sliders-horizontal',
  'grid-four',
  'list',
  'plus',
  'check',
  'x',
  'map-pin',
  'clock',
  'copy',
  'trash',
  'pencil-simple',
  'corners-out',
  'sidebar',
  'leaf',
  'scales',
  'info',
  'arrow-left',
  'arrow-right',
  'seal-check',
  'minus'
] as const

export function Overlays() {
  return (
    <>
      <div
        class={css.drawerScrim}
        id='mk-bag-drawer'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <aside
          class={css.drawer}
          role='dialog'
          aria-modal='true'
          aria-label='Shopping bag'
        >
          <header class={css.modalHead}>
            <h2>Bag</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-modal='mk-bag-drawer'
              aria-label='Close bag'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div
            class={css.drawerBody}
            id='mk-bag-body'
            onclick={browser.handleClick}
            onchange={overlaysBrowser.handleChange}
          />
        </aside>
      </div>

      <div
        class={css.modalScrim}
        id='mk-post-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <form
          class={css.modal}
          id='mk-post-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-post-title'
          onsubmit={overlaysBrowser.submitListing}
        >
          <header class={css.modalHead}>
            <h2 id='mk-post-title'>Post a listing</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-modal='mk-post-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <input type='hidden' id='mk-f-id' />
            <label class={css.field}>
              <span>Title</span>
              <input
                id='mk-f-title'
                type='text'
                required
                maxLength={120}
                placeholder='Sony MDR-7506 or ISO: 27" matte monitor'
              />
            </label>

            <div class={css.field}>
              <span>Listing type</span>
              <div class={css.modeSwitch}>
                {(
                  ['sale', 'digital', 'trade', 'free', 'iso'] as const
                ).map((m) => (
                  <button
                    type='button'
                    class={`${css.modeOpt}${m === 'sale' ? ` ${parentCss.active}` : ''}`}
                    data-f-mode={m}
                    onclick={overlaysBrowser.selectFormMode}
                  >
                    {MODE_META[m].short}
                  </button>
                ))}
              </div>
            </div>

            <div class={css.formGrid}>
              <label class={css.field}>
                <span>Category</span>
                <select id='mk-f-category'>
                  {Object.entries(CATEGORY_META).map(
                    ([key, meta]) => (
                      <option value={key}>{meta.label}</option>
                    )
                  )}
                </select>
              </label>
              <label class={css.field} id='mk-f-price-wrap'>
                <span id='mk-f-price-label'>Price (USD)</span>
                <input
                  id='mk-f-price'
                  type='number'
                  min='0'
                  max='50000'
                  value='120'
                />
              </label>
              <label class={css.field}>
                <span>Condition</span>
                <select id='mk-f-condition'>
                  {Object.entries(CONDITION_META).map(
                    ([key, meta]) => (
                      <option value={key}>{meta.label}</option>
                    )
                  )}
                </select>
              </label>
            </div>

            <div
              class={`${css.formGrid} ${css.two}`}
              id='mk-f-loc-wrap'
            >
              <label class={css.field}>
                <span>Pickup city</span>
                <select id='mk-f-city'>
                  {CITIES.map((city) => (
                    <option value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label class={css.field}>
                <span>Fulfillment</span>
                <select id='mk-f-fulfill'>
                  <option value='both'>Pickup or shipping</option>
                  <option value='pickup'>Local pickup only</option>
                  <option value='shipping'>Shipping only</option>
                  <option value='digital'>
                    Instant digital download
                  </option>
                </select>
              </label>
            </div>

            <label class={css.field} id='mk-f-trade-wrap' hidden>
              <span>Looking for in trade</span>
              <input
                id='mk-f-trade'
                type='text'
                maxLength={140}
                placeholder='Compact field recorder, analog synth, or print zines'
              />
            </label>

            <label class={css.field}>
              <span>Honest flaws &amp; wear disclosure</span>
              <input
                id='mk-f-flaws'
                type='text'
                required
                maxLength={180}
                placeholder='Light scuff on bezel; zero dead pixels'
              />
            </label>

            <label class={css.field}>
              <span>Included items (comma-separated)</span>
              <input
                id='mk-f-included'
                type='text'
                maxLength={240}
                placeholder='Original box, braided cable, calibration sheet'
              />
            </label>

            <label class={css.field}>
              <span>Details &amp; provenance</span>
              <textarea
                id='mk-f-desc'
                rows={3}
                maxLength={600}
                placeholder='Share where you bought it, how it was used, and why you are passing it along.'
              />
            </label>

            <label class={parentCss.toggleRow}>
              <input type='checkbox' id='mk-f-obo' />
              <span>Open to reasonable offers (OBO)</span>
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={parentCss.ghostBtn}
              data-close-modal='mk-post-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class={parentCss.primaryBtn}
              id='mk-f-submit'
            >
              Publish listing
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.modalScrim}
        id='mk-offer-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <form
          class={`${css.modal} ${css.narrow}`}
          id='mk-offer-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-offer-title'
          onsubmit={overlaysBrowser.submitOffer}
        >
          <header class={css.modalHead}>
            <h2 id='mk-offer-title'>Make an offer</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-modal='mk-offer-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div class={css.modalBody}>
            <p class={css.offerSub} id='mk-offer-sub' />
            <label class={css.field} id='mk-offer-amt-wrap'>
              <span>Offer amount (USD)</span>
              <input
                id='mk-offer-amount'
                type='number'
                min='1'
                max='50000'
              />
            </label>
            <label class={css.field}>
              <span id='mk-offer-note-lbl'>Message to seller</span>
              <textarea
                id='mk-offer-note'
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
              class={parentCss.ghostBtn}
              data-close-modal='mk-offer-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Cancel
            </button>
            <button type='submit' class={parentCss.primaryBtn}>
              Send
            </button>
          </footer>
        </form>
      </div>

      <div
        class={css.modalScrim}
        id='mk-compare-modal'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div
          class={`${css.modal} ${css.wide}`}
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-compare-heading'
        >
          <header class={css.modalHead}>
            <h2 id='mk-compare-heading'>Compare listings</h2>
            <button
              type='button'
              class={`${parentCss.iconBtn} ${parentCss.sm}`}
              data-close-modal='mk-compare-modal'
              aria-label='Close'
              onclick={overlaysBrowser.closeModal}
            >
              <Icon name='x' size={15} />
            </button>
          </header>
          <div
            class={css.modalBody}
            id='mk-compare-body'
            onclick={browser.handleClick}
          />
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={parentCss.ghostBtn}
              id='mk-clear-compare-btn'
              onclick={overlaysBrowser.clearCompare}
            >
              Clear selection
            </button>
            <button
              type='button'
              class={parentCss.primaryBtn}
              data-close-modal='mk-compare-modal'
              onclick={overlaysBrowser.closeModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      <div
        class={css.sellerPop}
        id='mk-seller-pop'
        role='dialog'
        aria-label='Seller card'
        hidden
      />

      <div
        class={css.paletteScrim}
        id='mk-palette'
        onclick={overlaysBrowser.dismissModal}
        hidden
      >
        <div
          class={css.palette}
          role='dialog'
          aria-modal='true'
          aria-label='Search marketplace and commands'
        >
          <div class={css.palInputRow}>
            <Icon name='magnifying-glass' size={16} />
            <input
              id='mk-pal-input'
              type='text'
              placeholder='Search items, flaws, cities, or actions…'
              aria-label='Search marketplace'
              autoComplete='off'
              oninput={overlaysBrowser.filterPalette}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class={css.palList}
            id='mk-pal-list'
            onclick={browser.handleClick}
          />
        </div>
      </div>

      <div
        class={css.toast}
        id='mk-toast'
        role='status'
        aria-live='polite'
        hidden
      />

      <div hidden aria-hidden='true'>
        {SPRITE_ICONS.map((name) => (
          <Icon name={name} size={14} />
        ))}
      </div>
    </>
  )
}
