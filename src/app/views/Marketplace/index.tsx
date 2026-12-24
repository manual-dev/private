import { Icon } from '#ui'
import {
  closeWindowDrawers,
  toggleWindowSidebar
} from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import {
  onBackdropClick,
  onCategoryClick,
  onCityClick,
  onClearCompare,
  onCloseModal,
  onCurrencyChange,
  onFormModeClick,
  onFulfillmentClick,
  onMarketChange,
  onMarketClick,
  onMarketSubmit,
  onModeClick,
  onOboFilterChange,
  onOfferSubmit,
  onOpenBag,
  onOpenCompare,
  onOpenPalette,
  onOpenPost,
  onOpenView,
  onPaletteInput,
  onPostSubmit,
  onResetFilters,
  onSortChange,
  onValueFilterChange,
  onViewTab
} from './browser.ts'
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
    <div class='mk-side-head'>
      <span class='mk-side-title'>Marketplace</span>
      <span
        class='mk-side-count'
        id='mk-side-count'
      >
        {activeListings.length}
      </span>
      <button
        type='button'
        class='mk-icon-btn sm mk-mobile-only'
        aria-label='Close marketplace sidebar'
        onclick={closeWindowDrawers}
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
    <div class='mk-side-body'>
      <button
        type='button'
        class='mk-search-trigger'
        id='mk-open-palette-btn'
        onclick={onOpenPalette}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        <span>Search listings…</span>
        <kbd>⌘K</kbd>
      </button>

      <div class='mk-side-section'>
        <button
          type='button'
          class='mk-nav-row is-active'
          data-open-view='grid'
          onclick={onOpenView}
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
          class='mk-nav-row'
          data-open-view='iso'
          onclick={onOpenView}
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
          class='mk-nav-row'
          data-open-view='saved'
          onclick={onOpenView}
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
          class='mk-nav-row'
          id='mk-open-bag-side'
          onclick={onOpenBag}
        >
          <Icon
            name='shopping-bag'
            size={15}
          />
          <span>Bag</span>
          <small id='mk-side-bag-count'>{DEFAULT_BAG.length}</small>
        </button>
      </div>

      <div class='mk-side-group'>
        <div class='mk-side-label'>Type</div>
        <div class='mk-side-list'>
          {MODE_FILTERS.map((m) => {
            const count =
              m.id === 'all'
                ? activeListings.length
                : activeListings.filter((l) => l.mode === m.id).length
            return (
              <button
                type='button'
                class={`mk-filter-row${m.id === 'all' ? ' is-active' : ''}`}
                data-mode={m.id}
                aria-pressed={m.id === 'all' ? 'true' : 'false'}
                onclick={onModeClick}
              >
                <span class={`mk-mode-dot is-${m.id}`} />
                <span>{m.label}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class='mk-side-group'>
        <div class='mk-side-label'>Categories</div>
        <div class='mk-cat-grid'>
          <button
            type='button'
            class='mk-cat-btn is-active'
            data-category='all'
            onclick={onCategoryClick}
          >
            All
          </button>
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <button
              type='button'
              class='mk-cat-btn'
              data-category={key}
              onclick={onCategoryClick}
            >
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      <div class='mk-side-group'>
        <div class='mk-side-label'>Pickup city</div>
        <div class='mk-side-list'>
          <button
            type='button'
            class='mk-filter-row is-active'
            data-city='all'
            aria-pressed='true'
            onclick={onCityClick}
          >
            <Icon
              name='truck'
              size={13}
              class='mk-row-ic'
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
                class='mk-filter-row'
                data-city={city}
                aria-pressed='false'
                onclick={onCityClick}
              >
                <Icon
                  name='map-pin'
                  size={13}
                  class='mk-row-ic'
                />
                <span>{city}</span>
                <small>{count}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div class='mk-side-group'>
        <div class='mk-side-label'>Refinements</div>
        <label class='mk-toggle-row'>
          <input
            type='checkbox'
            id='mk-flt-value'
            onchange={onValueFilterChange}
          />
          <span>Below typical price</span>
        </label>
        <label class='mk-toggle-row'>
          <input
            type='checkbox'
            id='mk-flt-obo'
            onchange={onOboFilterChange}
          />
          <span>Open to offers / OBO</span>
        </label>
        <div class='mk-pref-pair'>
          <button
            type='button'
            class='mk-seg-mini is-active'
            data-fulfillment='all'
            onclick={onFulfillmentClick}
          >
            Any
          </button>
          <button
            type='button'
            class='mk-seg-mini'
            data-fulfillment='pickup'
            onclick={onFulfillmentClick}
          >
            Pickup
          </button>
          <button
            type='button'
            class='mk-seg-mini'
            data-fulfillment='digital'
            onclick={onFulfillmentClick}
          >
            Digital
          </button>
        </div>
      </div>

      <div class='mk-side-foot'>
        <button
          type='button'
          class='mk-foot-btn'
          id='mk-open-compare-btn'
          onclick={onOpenCompare}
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
          class='mk-foot-link'
          id='mk-reset-filters-btn'
          onclick={onResetFilters}
          hidden
        >
          Reset filters
        </button>
      </div>
    </div>
  )

  const topbar = (
    <div class='mk-topbar'>
      <button
        type='button'
        class='mk-icon-btn mk-mobile-only'
        aria-label='Toggle marketplace sidebar'
        onclick={toggleWindowSidebar}
      >
        <Icon
          name='sidebar'
          size={16}
        />
      </button>

      <div
        class='mk-view-tabs'
        role='tablist'
        aria-label='Marketplace view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={`mk-view-tab${tab.id === 'grid' ? ' is-active' : ''}`}
            data-view={tab.id}
            aria-selected={tab.id === 'grid' ? 'true' : 'false'}
            onclick={onViewTab}
          >
            <Icon
              name={tab.icon}
              size={14}
            />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <span class='mk-grow' />

      <label
        class='mk-select-wrap'
        title='Sort listings'
      >
        <select
          id='mk-sort-select'
          class='mk-select'
          aria-label='Sort listings'
          onchange={onSortChange}
        >
          <option value='newest'>Newest</option>
          <option value='value'>Best value</option>
          <option value='price-asc'>Price: Low → High</option>
          <option value='price-desc'>Price: High → Low</option>
        </select>
      </label>

      <label
        class='mk-select-wrap mk-curr-wrap'
        title='Display currency'
      >
        <select
          id='mk-currency-select'
          class='mk-select'
          aria-label='Currency'
          onchange={onCurrencyChange}
        >
          {Object.entries(CURRENCY_META).map(([code, meta]) => (
            <option value={code}>{meta.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class='mk-ghost-btn sm mk-bag-btn'
        id='mk-open-bag-btn'
        aria-label='Open bag'
        onclick={onOpenBag}
      >
        <Icon
          name='shopping-bag'
          size={14}
        />
        <span class='mk-bag-btn-label'>Bag</span>
        <span
          class='mk-bag-btn-count'
          id='mk-bag-badge'
        >
          {DEFAULT_BAG.length}
        </span>
      </button>

      <button
        type='button'
        class='mk-primary-btn'
        id='mk-post-btn'
        onclick={onOpenPost}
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
    <div
      class='marketplace'
      id='marketplace-root'
      data-init={serializeInitialData()}
    >
      <Window
        sidebarHead={sidebarHead}
        sidebar={sidebar}
        topbar={topbar}
      >
        <div
          class='mk-filter-ribbon'
          id='mk-filter-ribbon'
          hidden
        >
          <span id='mk-filter-ribbon-label' />
          <button
            type='button'
            class='mk-ribbon-clear'
            id='mk-ribbon-clear-btn'
            onclick={onResetFilters}
          >
            Clear
          </button>
        </div>

        <section
          class='mk-stage'
          id='mk-stage'
          aria-label='Marketplace listings'
        >
          {/* LISTINGS / LEDGER / WANTED / SAVED */}
          <div
            class='mk-wrap'
            id='mk-browse-wrap'
          >
            <header class='mk-intro'>
              <div>
                <h1
                  class='mk-intro-title'
                  id='mk-intro-title'
                >
                  Community Marketplace
                </h1>
                <p
                  class='mk-intro-sub'
                  id='mk-intro-sub'
                >
                  Honest condition notes, fair-price checks, trades,
                  and DRM-free digital work.
                </p>
              </div>
              <div
                class='mk-intro-stat'
                id='mk-intro-stat'
              >
                {activeListings.length} active · {isoListings.length}{' '}
                wanted
              </div>
            </header>

            <div
              class='mk-grid'
              id='mk-grid'
              onclick={onMarketClick}
            >
              {activeListings.map((item) => {
                const priceInfo = assessPrice(item, 'USD')
                const secondaryMeta =
                  item.mode === 'digital'
                    ? 'Offline edition'
                    : CONDITION_META[item.condition].label
                return (
                  <article
                    class='mk-card'
                    data-select-item={item.id}
                  >
                    <div class='mk-card-media'>
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        loading='lazy'
                        referrerPolicy='no-referrer'
                      />
                    </div>
                    <div class='mk-card-body'>
                      <div class='mk-card-eyebrow'>
                        <span class={`mk-mode-dot is-${item.mode}`} />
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
                      <h2 class='mk-card-title'>{item.title}</h2>
                      <p class='mk-card-flaw'>{item.flaws}</p>
                      <div class='mk-card-foot'>
                        <strong class='mk-card-price'>
                          {formatListingPrice(item, 'USD')}
                        </strong>
                        {priceInfo.tone === 'good' ? (
                          <span class='mk-card-verdict is-good'>
                            Below typical
                          </span>
                        ) : item.obo ? (
                          <span class='mk-card-verdict'>OBO</span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <div
              class='mk-ledger'
              id='mk-ledger'
              onclick={onMarketClick}
              hidden
            />

            <div
              class='mk-iso-list'
              id='mk-iso-list'
              onclick={onMarketClick}
              hidden
            />

            <div
              class='mk-saved-view'
              id='mk-saved-view'
              onclick={onMarketClick}
              hidden
            />

            <div
              class='mk-empty'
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
                class='mk-ghost-btn'
                onclick={onResetFilters}
              >
                Reset filters
              </button>
            </div>
          </div>

          {/* FULL-PAGE LISTING DETAIL VIEW */}
          <div
            class='mk-detail-wrap'
            id='mk-detail-wrap'
            onclick={onMarketClick}
            onsubmit={onMarketSubmit}
            hidden
          />
        </section>
      </Window>

      {/* BAG SLIDE-OVER DRAWER */}
      <div
        class='mk-drawer-scrim'
        id='mk-bag-drawer'
        onclick={onBackdropClick}
        hidden
      >
        <aside
          class='mk-drawer'
          role='dialog'
          aria-modal='true'
          aria-label='Shopping bag'
        >
          <header class='mk-modal-head'>
            <h2>Bag</h2>
            <button
              type='button'
              class='mk-icon-btn sm'
              data-close-modal='mk-bag-drawer'
              aria-label='Close bag'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div
            class='mk-drawer-body'
            id='mk-bag-body'
            onclick={onMarketClick}
            onchange={onMarketChange}
          />
        </aside>
      </div>

      {/* POST / EDIT LISTING MODAL */}
      <div
        class='mk-modal-scrim'
        id='mk-post-modal'
        onclick={onBackdropClick}
        hidden
      >
        <form
          class='mk-modal'
          id='mk-post-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-post-title'
          onsubmit={onPostSubmit}
        >
          <header class='mk-modal-head'>
            <h2 id='mk-post-title'>Post a listing</h2>
            <button
              type='button'
              class='mk-icon-btn sm'
              data-close-modal='mk-post-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='mk-modal-body'>
            <input
              type='hidden'
              id='mk-f-id'
            />
            <label class='mk-field'>
              <span>Title</span>
              <input
                id='mk-f-title'
                type='text'
                required
                maxLength={120}
                placeholder='Sony MDR-7506 or ISO: 27" matte monitor'
              />
            </label>

            <div class='mk-field'>
              <span>Listing type</span>
              <div class='mk-mode-switch'>
                {(
                  ['sale', 'digital', 'trade', 'free', 'iso'] as const
                ).map((m) => (
                  <button
                    type='button'
                    class={`mk-mode-opt${m === 'sale' ? ' is-active' : ''}`}
                    data-f-mode={m}
                    onclick={onFormModeClick}
                  >
                    {MODE_META[m].short}
                  </button>
                ))}
              </div>
            </div>

            <div class='mk-form-grid'>
              <label class='mk-field'>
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
                class='mk-field'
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
              <label class='mk-field'>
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
              class='mk-form-grid two'
              id='mk-f-loc-wrap'
            >
              <label class='mk-field'>
                <span>Pickup city</span>
                <select id='mk-f-city'>
                  {CITIES.map((city) => (
                    <option value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label class='mk-field'>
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
              class='mk-field'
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

            <label class='mk-field'>
              <span>Honest flaws &amp; wear disclosure</span>
              <input
                id='mk-f-flaws'
                type='text'
                required
                maxLength={180}
                placeholder='Light scuff on bezel; zero dead pixels'
              />
            </label>

            <label class='mk-field'>
              <span>Included items (comma-separated)</span>
              <input
                id='mk-f-included'
                type='text'
                maxLength={240}
                placeholder='Original box, braided cable, calibration sheet'
              />
            </label>

            <label class='mk-field'>
              <span>Details &amp; provenance</span>
              <textarea
                id='mk-f-desc'
                rows={3}
                maxLength={600}
                placeholder='Share where you bought it, how it was used, and why you are passing it along.'
              />
            </label>

            <label class='mk-toggle-row'>
              <input
                type='checkbox'
                id='mk-f-obo'
              />
              <span>Open to reasonable offers (OBO)</span>
            </label>
          </div>
          <footer class='mk-modal-foot'>
            <button
              type='button'
              class='mk-ghost-btn'
              data-close-modal='mk-post-modal'
              onclick={onCloseModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class='mk-primary-btn'
              id='mk-f-submit'
            >
              Publish listing
            </button>
          </footer>
        </form>
      </div>

      {/* OFFER / TRADE / MESSAGE MODAL */}
      <div
        class='mk-modal-scrim'
        id='mk-offer-modal'
        onclick={onBackdropClick}
        hidden
      >
        <form
          class='mk-modal narrow'
          id='mk-offer-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-offer-title'
          onsubmit={onOfferSubmit}
        >
          <header class='mk-modal-head'>
            <h2 id='mk-offer-title'>Make an offer</h2>
            <button
              type='button'
              class='mk-icon-btn sm'
              data-close-modal='mk-offer-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='mk-modal-body'>
            <p
              class='mk-offer-sub'
              id='mk-offer-sub'
            />
            <label
              class='mk-field'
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
            <label class='mk-field'>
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
          <footer class='mk-modal-foot'>
            <button
              type='button'
              class='mk-ghost-btn'
              data-close-modal='mk-offer-modal'
              onclick={onCloseModal}
            >
              Cancel
            </button>
            <button
              type='submit'
              class='mk-primary-btn'
            >
              Send
            </button>
          </footer>
        </form>
      </div>

      {/* SIDE-BY-SIDE COMPARE MODAL */}
      <div
        class='mk-modal-scrim'
        id='mk-compare-modal'
        onclick={onBackdropClick}
        hidden
      >
        <div
          class='mk-modal wide'
          role='dialog'
          aria-modal='true'
          aria-labelledby='mk-compare-heading'
        >
          <header class='mk-modal-head'>
            <h2 id='mk-compare-heading'>Compare listings</h2>
            <button
              type='button'
              class='mk-icon-btn sm'
              data-close-modal='mk-compare-modal'
              aria-label='Close'
              onclick={onCloseModal}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div
            class='mk-modal-body mk-compare-body'
            id='mk-compare-body'
            onclick={onMarketClick}
          />
          <footer class='mk-modal-foot'>
            <button
              type='button'
              class='mk-ghost-btn'
              id='mk-clear-compare-btn'
              onclick={onClearCompare}
            >
              Clear selection
            </button>
            <button
              type='button'
              class='mk-primary-btn'
              data-close-modal='mk-compare-modal'
              onclick={onCloseModal}
            >
              Done
            </button>
          </footer>
        </div>
      </div>

      {/* SELLER CARD POPOVER */}
      <div
        class='mk-seller-pop'
        id='mk-seller-pop'
        role='dialog'
        aria-label='Seller card'
        hidden
      />

      {/* COMMAND PALETTE */}
      <div
        class='mk-palette-scrim'
        id='mk-palette'
        onclick={onBackdropClick}
        hidden
      >
        <div
          class='mk-palette'
          role='dialog'
          aria-modal='true'
          aria-label='Search marketplace and commands'
        >
          <div class='mk-pal-input-row'>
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
              oninput={onPaletteInput}
            />
            <kbd>ESC</kbd>
          </div>
          <div
            class='mk-pal-list'
            id='mk-pal-list'
            onclick={onMarketClick}
          />
        </div>
      </div>

      <div
        class='mk-toast'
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
  )
}

export default MarketplaceView
