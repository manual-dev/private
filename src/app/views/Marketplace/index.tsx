import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as windowBrowser from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import {
  CATEGORY_META,
  CITIES,
  CONDITION_META,
  CURRENCY_META,
  DEFAULT_BAG,
  DEFAULT_SAVED,
  MODE_META,
  SEED_LISTINGS,
  assessPrice,
  formatListingPrice,
  serializeInitialData
} from './data.ts'

export const route = '/marketplace'

const VIEW_TABS = [
  { id: 'grid', label: 'Browse', icon: 'grid-four' },
  { id: 'list', label: 'Ledger', icon: 'list' },
  { id: 'iso', label: 'Wanted', icon: 'magnifying-glass' }
] as const

const MODE_FILTERS = [
  { id: 'all', label: 'All listings' },
  { id: 'sale', label: 'For sale' },
  { id: 'digital', label: 'DRM-free digital' },
  { id: 'trade', label: 'Trade / Swap' },
  { id: 'free', label: 'Free shelf' }
] as const

export function MarketplaceView() {
  const activeListings = SEED_LISTINGS.filter((l) => l.mode !== 'iso')
  const isoListings = SEED_LISTINGS.filter((l) => l.mode === 'iso')

  const sidebarHead = (
    <div class={css.sideHead}>
      <span class={css.sideTitle}>Marketplace</span>
      <span
        class={css.sideCount}
        id='mk-side-count'
      >
        {activeListings.length}
      </span>
      <button
        type='button'
        class={`${css.iconBtn} ${css.sm} ${css.mobileOnly}`}
        aria-label='Close marketplace sidebar'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
    <div class={css.sideBody}>
      <button
        type='button'
        class={css.searchTrigger}
        id='mk-open-palette-btn'
        onclick={browser.openPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search listings…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class={css.sideSection}>
        <button
          type='button'
          class={`${css.navRow} ${css.active}`}
          data-open-view='grid'
          onclick={browser.openView}
        >
          <Icon
            name='storefront'
            size={15}
          />
          <span>All active</span>
          <small>{activeListings.length}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-open-view='iso'
          onclick={browser.openView}
        >
          <Icon
            name='magnifying-glass'
            size={15}
          />
          <span>Wanted (ISO)</span>
          <small id='mk-side-iso-count'>{isoListings.length}</small>
        </button>
        <button
          type='button'
          class={css.navRow}
          data-open-view='saved'
          onclick={browser.openView}
        >
          <Icon
            name='bookmark-simple'
            size={15}
          />
          <span>Saved</span>
          <small id='mk-side-saved-count'>
            {DEFAULT_SAVED.length}
          </small>
        </button>
        <button
          type='button'
          class={css.navRow}
          id='mk-open-bag-side'
          onclick={browser.openBag}
        >
          <Icon
            name='shopping-bag'
            size={15}
          />
          <span>Bag</span>
          <small id='mk-side-bag-count'>{DEFAULT_BAG.length}</small>
        </button>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Type</div>
        <div class={css.sideList}>
          {MODE_FILTERS.map((m) => {
            const count =
              m.id === 'all'
                ? activeListings.length
                : activeListings.filter((l) => l.mode === m.id).length
            return (
              <button
                type='button'
                class={`${css.filterRow}${m.id === 'all' ? ` ${css.active}` : ''}`}
                data-mode={m.id}
                aria-pressed={m.id === 'all' ? 'true' : 'false'}
                onclick={browser.selectMode}
              >
                <span class={`${css.modeDot} ${css[m.id] ?? ''}`} />
                <span>{m.label}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Categories</div>
        <div class={css.catGrid}>
          <button
            type='button'
            class={`${css.catBtn} ${css.active}`}
            data-category='all'
            onclick={browser.selectCategory}
          >
            All
          </button>
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <button
              type='button'
              class={css.catBtn}
              data-category={key}
              onclick={browser.selectCategory}
            >
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Pickup city</div>
        <div class={css.sideList}>
          <button
            type='button'
            class={`${css.filterRow} ${css.active}`}
            data-city='all'
            aria-pressed='true'
            onclick={browser.selectCity}
          >
            <Icon
              name='truck'
              size={13}
              class={css.rowIc}
            />
            <span>Everywhere</span>
            <small>{activeListings.length}</small>
          </button>
          {CITIES.map((city) => {
            const count = activeListings.filter(
              (l) => l.city === city
            ).length
            return (
              <button
                type='button'
                class={css.filterRow}
                data-city={city}
                aria-pressed='false'
                onclick={browser.selectCity}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class={css.rowIc}
                />
                <span>{city}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class={css.sideGroup}>
        <div class={css.sideLabel}>Refinements</div>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-value'
            onchange={browser.filterByValue}
          />
          <span>Below typical price</span>
        </label>
        <label class={css.toggleRow}>
          <input
            type='checkbox'
            id='mk-flt-obo'
            onchange={browser.toggleOboFilter}
          />
          <span>Open to offers / OBO</span>
        </label>
        <div class={css.prefPair}>
          <button
            type='button'
            class={`${css.segMini} ${css.active}`}
            data-fulfillment='all'
            onclick={browser.selectFulfillment}
          >
            Any
          </button>
          <button
            type='button'
            class={css.segMini}
            data-fulfillment='pickup'
            onclick={browser.selectFulfillment}
          >
            Pickup
          </button>
          <button
            type='button'
            class={css.segMini}
            data-fulfillment='digital'
            onclick={browser.selectFulfillment}
          >
            Digital
          </button>
        </div>
      </div>

      <div class={css.sideFoot}>
        <button
          type='button'
          class={css.footBtn}
          id='mk-open-compare-btn'
          onclick={browser.openCompare}
          disabled
        >
          <Icon
            name='scales'
            size={14}
          />
          <span id='mk-compare-label'>Compare (0/3)</span>
        </button>
        <button
          type='button'
          class={css.footLink}
          id='mk-reset-filters-btn'
          onclick={browser.resetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )

  const topbar = (
    <div class={css.topbar}>
      <button
        type='button'
        class={`${css.iconBtn} ${css.mobileOnly}`}
        aria-label='Toggle marketplace sidebar'
        onclick={windowBrowser.toggleWindowSidebar}
      >
        <Icon
          name='sidebar'
          size={16}
        />
      </button>

      <div
        class={css.viewTabs}
        role='tablist'
        aria-label='Marketplace view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={`${css.viewTab}${tab.id === 'grid' ? ` ${css.active}` : ''}`}
            data-view={tab.id}
            aria-selected={tab.id === 'grid' ? 'true' : 'false'}
            onclick={browser.selectViewTab}
          >
            <Icon
              name={tab.icon}
              size={14}
            />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <span class={css.grow} />

      <label
        class={css.selectWrap}
        title='Sort listings'
      >
        <select
          id='mk-sort-select'
          class={css.select}
          aria-label='Sort listings'
          onchange={browser.sortListings}
        >
          <option value='newest'>Newest</option>
          <option value='value'>Best value</option>
          <option value='price-asc'>Price: Low → High</option>
          <option value='price-desc'>Price: High → Low</option>
        </select>
      </label>

      <label
        class={`${css.selectWrap} ${css.currWrap}`}
        title='Display currency'
      >
        <select
          id='mk-currency-select'
          class={css.select}
          aria-label='Currency'
          onchange={browser.changeCurrency}
        >
          {Object.entries(CURRENCY_META).map(([code, meta]) => (
            <option value={code}>{meta.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class={`${css.ghostBtn} ${css.sm} ${css.bagBtn}`}
        id='mk-open-bag-btn'
        aria-label='Open bag'
        onclick={browser.openBag}
      >
        <Icon
          name='shopping-bag'
          size={14}
        />
        <span class={css.bagBtnLabel}>Bag</span>
        <span
          class={css.bagBtnCount}
          id='mk-bag-badge'
        >
          {DEFAULT_BAG.length}
        </span>
      </button>

      <button
        type='button'
        class={css.primaryBtn}
        id='mk-post-btn'
        onclick={browser.showPostModal}
      >
        <Icon
          name='plus'
          size={14}
        />
        <span>Post</span>
      </button>
    </div>
  )

  return (
    <Shell>
    <div
      class={css.root}
      id='marketplace-root'
      data-init={serializeInitialData()}
    >
      <Window
        sidebarHead={sidebarHead}
        sidebar={sidebar}
        topbar={topbar}
      >
        <div
          class={css.filterRibbon}
          id='mk-filter-ribbon'
          hidden
        >
          <span id='mk-filter-ribbon-label' />
          <button
            type='button'
            class={css.ribbonClear}
            id='mk-ribbon-clear-btn'
            onclick={browser.resetFilters}
          >
            Clear
          </button>
        </div>

        <section
          class={css.stage}
          id='mk-stage'
          aria-label='Marketplace listings'
        >
          {/* LISTINGS / LEDGER / WANTED / SAVED */}
          <div
            class={css.wrap}
            id='mk-browse-wrap'
          >
            <header class={css.intro}>
              <div>
                <h1
                  class={css.introTitle}
                  id='mk-intro-title'
                >
                  Community Marketplace
                </h1>
                <p
                  class={css.introSub}
                  id='mk-intro-sub'
                >
                  Honest condition notes, fair-price checks, trades,
                  and DRM-free digital work.
                </p>
              </div>
              <div
                class={css.introStat}
                id='mk-intro-stat'
              >
                {activeListings.length} active · {isoListings.length}{' '}
                wanted
              </div>
            </header>

            <div
              class={css.grid}
              id='mk-grid'
              onclick={browser.handleClick}
            >
              {activeListings.map((item) => {
                const priceInfo = assessPrice(item, 'USD')
                const secondaryMeta =
                  item.mode === 'digital'
                    ? 'Offline edition'
                    : CONDITION_META[item.condition].label
                return (
                  <article
                    class={css.card}
                    data-select-item={item.id}
                  >
                    <div class={css.cardMedia}>
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        loading='lazy'
                        referrerPolicy='no-referrer'
                      />
                    </div>
                    <div class={css.cardBody}>
                      <div class={css.cardEyebrow}>
                        <span class={`${css.modeDot} ${css[item.mode] ?? ''}`} />
                        <span>{MODE_META[item.mode].short}</span>
                        <span aria-hidden='true'>·</span>
                        <span>{secondaryMeta}</span>
                        {item.city ? (
                          <>
                            <span aria-hidden='true'>·</span>
                            <span>{item.city}</span>
                          </>
                        ) : null}
                      </div>
                      <h2 class={css.cardTitle}>{item.title}</h2>
                      <p class={css.cardFlaw}>{item.flaws}</p>
                      <div class={css.cardFoot}>
                        <strong class={css.cardPrice}>
                          {formatListingPrice(item, 'USD')}
                        </strong>
                        {priceInfo.tone === 'good' ? (
                          <span class={`${css.cardVerdict} ${css.good}`}>
                            Below typical
                          </span>
                        ) : item.obo ? (
                          <span class={css.cardVerdict}>OBO</span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <div
              class={css.ledger}
              id='mk-ledger'
              onclick={browser.handleClick}
              hidden
            />

            <div
              class={css.isoList}
              id='mk-iso-list'
              onclick={browser.handleClick}
              hidden
            />

            <div
              class={css.savedView}
              id='mk-saved-view'
              onclick={browser.handleClick}
              hidden
            />

            <div
              class={css.empty}
              id='mk-empty'
              hidden
            >
              <Icon
                name='storefront'
                size={24}
              />
              <h3>No listings match these filters</h3>
              <p>Try widening your category, city, or search text.</p>
              <button
                type='button'
                class={css.ghostBtn}
                onclick={browser.resetFilters}
              >
                Reset filters
              </button>
            </div>
          </div>

          {/* FULL-PAGE LISTING DETAIL VIEW */}
          <div
            class={css.detailWrap}
            id='mk-detail-wrap'
            onclick={browser.handleClick}
            onsubmit={browser.handleSubmit}
            hidden
          />
        </section>
      </Window>

      {/* BAG SLIDE-OVER DRAWER */}
      <div
        class={css.drawerScrim}
        id='mk-bag-drawer'
        onclick={browser.dismissModal}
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
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='mk-bag-drawer'
              aria-label='Close bag'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div
            class={css.drawerBody}
            id='mk-bag-body'
            onclick={browser.handleClick}
            onchange={browser.handleChange}
          />
        </aside>
      </div>

      {/* POST / EDIT LISTING MODAL */}
      <div
        class={css.modalScrim}
        id='mk-post-modal'
        onclick={browser.dismissModal}
        hidden
      >
        <form
          class={css.modal}
          id='mk-post-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-post-title'
          onsubmit={browser.submitListing}
        >
          <header class={css.modalHead}>
            <h2 id='mk-post-title'>Post a listing</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='mk-post-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class={css.modalBody}>
            <input
              type='hidden'
              id='mk-f-id'
            />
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
                    class={`${css.modeOpt}${m === 'sale' ? ` ${css.active}` : ''}`}
                    data-f-mode={m}
                    onclick={browser.selectFormMode}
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
              <label
                class={css.field}
                id='mk-f-price-wrap'
              >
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

            <label
              class={css.field}
              id='mk-f-trade-wrap'
              hidden
            >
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

            <label class={css.toggleRow}>
              <input
                type='checkbox'
                id='mk-f-obo'
              />
              <span>Open to reasonable offers (OBO)</span>
            </label>
          </div>
          <footer class={css.modalFoot}>
            <button
              type='button'
              class={css.ghostBtn}
              data-close-modal='mk-post-modal'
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
        </form>
      </div>

      {/* OFFER / TRADE / MESSAGE MODAL */}
      <div
        class={css.modalScrim}
        id='mk-offer-modal'
        onclick={browser.dismissModal}
        hidden
      >
        <form
          class={`${css.modal} ${css.narrow}`}
          id='mk-offer-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-offer-title'
          onsubmit={browser.submitOffer}
        >
          <header class={css.modalHead}>
            <h2 id='mk-offer-title'>Make an offer</h2>
            <button
              type='button'
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='mk-offer-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class={css.modalBody}>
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
              class={css.ghostBtn}
              data-close-modal='mk-offer-modal'
              onclick={browser.closeModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class={css.primaryBtn}
            >
              Send
            </button>
          </footer>
        </form>
      </div>

      {/* SIDE-BY-SIDE COMPARE MODAL */}
      <div
        class={css.modalScrim}
        id='mk-compare-modal'
        onclick={browser.dismissModal}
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
              class={`${css.iconBtn} ${css.sm}`}
              data-close-modal='mk-compare-modal'
              aria-label='Close'
              onclick={browser.closeModal}
            >
              <Icon
                name='x'
                size={15}
              />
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
              class={css.ghostBtn}
              id='mk-clear-compare-btn'
              onclick={browser.clearCompare}
            >
              Clear selection
            </button>
            <button
              type='button'
              class={css.primaryBtn}
              data-close-modal='mk-compare-modal'
              onclick={browser.closeModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      {/* SELLER CARD POPOVER */}
      <div
        class={css.sellerPop}
        id='mk-seller-pop'
        role='dialog'
        aria-label='Seller card'
        hidden
      />

      {/* COMMAND PALETTE */}
      <div
        class={css.paletteScrim}
        id='mk-palette'
        onclick={browser.dismissModal}
        hidden
      >
        <div
          class={css.palette}
          role='dialog'
          aria-modal='true'
          aria-label='Search marketplace and commands'
        >
          <div class={css.palInputRow}>
            <Icon
              name='magnifying-glass'
              size={16}
            />
            <input
              id='mk-pal-input'
              type='text'
              placeholder='Search items, flaws, cities, or actions…'
              aria-label='Search marketplace'
              autoComplete='off'
              oninput={browser.filterPalette}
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

      {/* Pre-register all icons used dynamically by browser.ts */}
      <div
        hidden
        aria-hidden='true'
      >
        {[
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
        ].map((name) => (
          <Icon
            name={name}
            size={14}
          />
        ))}
      </div>
    </div>
    </Shell>
  )
}

export default MarketplaceView
