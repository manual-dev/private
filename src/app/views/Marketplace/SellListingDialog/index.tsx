import { Form, Icon } from '#ui'
import { createListing } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const MODE_OPTIONS = [
  ['sale', 'Sale'],
  ['digital', 'DRM-free'],
  ['trade', 'Trade'],
  ['free', 'Free'],
  ['iso', 'ISO']
] as const

const CATEGORY_OPTIONS = [
  ['keyboards', 'Keyboards'],
  ['audio', 'Audio'],
  ['cameras', 'Cameras'],
  ['displays', 'Displays'],
  ['desk', 'Desk & Light'],
  ['print', 'Print & Zines'],
  ['software', 'Indie Digital']
] as const

const CONDITION_OPTIONS = [
  ['mint', 'Mint'],
  ['like-new', 'Like new'],
  ['good', 'Good'],
  ['well-loved', 'Well-loved'],
  ['parts', 'For parts'],
  ['drm-free', 'DRM-free']
] as const

const CITIES = [
  'Tbilisi',
  'London',
  'New York',
  'Berlin',
  'Lisbon',
  'Tokyo'
] as const

export function SellListingDialog() {
  return (
    <div
      class={css.modalScrim}
      id='mk-post-modal'
      onclick={browser.dismissModal}
      onload={browser.setupSellListingDialog}
      hidden
    >
      <Form
        action={createListing}
        class={css.modal}
        id='mk-post-form'
        role='dialog'
        aria-modal='true'
        aria-labelledby='mk-post-title'
        onsubmit={browser.closeModal}
      >
        <header class={css.modalHead}>
          <h2 id='mk-post-title'>Post a listing</h2>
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
          <input type='hidden' name='mode' id='mk-f-mode-input' value='sale' />
          <label class={css.field}>
            <span>Title</span>
            <input
              id='mk-f-title'
              name='title'
              type='text'
              required
              maxLength={120}
              placeholder='Sony MDR-7506 or ISO: 27" matte monitor'
            />
          </label>

          <div class={css.field}>
            <span>Listing type</span>
            <div class={css.modeSwitch}>
              {MODE_OPTIONS.map(([m, label]) => (
                <button
                  type='button'
                  class={css.modeOpt}
                  data-f-mode={m}
                  data-active={m === 'sale' ? 'true' : 'false'}
                  onclick={browser.selectFormMode}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div class={css.formGrid}>
            <label class={css.field}>
              <span>Category</span>
              <select id='mk-f-category' name='category'>
                {CATEGORY_OPTIONS.map(([key, label]) => (
                  <option value={key}>{label}</option>
                ))}
              </select>
            </label>
            <label class={css.field} id='mk-f-price-wrap'>
              <span id='mk-f-price-label'>Price (USD)</span>
              <input
                id='mk-f-price'
                name='price'
                type='number'
                min='0'
                max='50000'
                value='120'
              />
            </label>
            <label class={css.field}>
              <span>Condition</span>
              <select id='mk-f-condition' name='condition'>
                {CONDITION_OPTIONS.map(([key, label]) => (
                  <option value={key}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <div
            class={css.formGrid}
            data-cols='2'
            id='mk-f-loc-wrap'
          >
            <label class={css.field}>
              <span>Pickup city</span>
              <select id='mk-f-city' name='city'>
                {CITIES.map((city) => (
                  <option value={city}>{city}</option>
                ))}
              </select>
            </label>
            <label class={css.field}>
              <span>Fulfillment</span>
              <select id='mk-f-fulfill' name='fulfillment'>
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
              name='tradeFor'
              type='text'
              maxLength={140}
              placeholder='Compact field recorder, analog synth, or print zines'
            />
          </label>

          <label class={css.field}>
            <span>Honest flaws &amp; wear disclosure</span>
            <input
              id='mk-f-flaws'
              name='flaws'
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
              name='included'
              type='text'
              maxLength={240}
              placeholder='Original box, braided cable, calibration sheet'
            />
          </label>

          <label class={css.field}>
            <span>Details &amp; provenance</span>
            <textarea
              id='mk-f-desc'
              name='desc'
              rows={3}
              maxLength={600}
              placeholder='Share where you bought it, how it was used, and why you are passing it along.'
            />
          </label>

          <label class={css.toggleRow}>
            <input type='checkbox' id='mk-f-obo' name='obo' value='true' />
            <span>Open to reasonable offers (OBO)</span>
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
          <button
            type='submit'
            class={css.primaryBtn}
            id='mk-f-submit'
          >
            Publish listing
          </button>
        </footer>
      </Form>
    </div>
  )
}
