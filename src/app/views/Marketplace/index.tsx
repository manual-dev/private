import Shell from '../Shell/index.tsx'
import { Window, WindowSidebar } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Catalog } from './Catalog/index.tsx'
import { SEED_LISTINGS, serializeInitialData } from './data.ts'
import { Overlays } from './Overlays/index.tsx'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export const route = '/marketplace'

export function MarketplaceView() {
  const activeListings = SEED_LISTINGS.filter((l) => l.mode !== 'iso')
  const isoListings = SEED_LISTINGS.filter((l) => l.mode === 'iso')

  return (
    <Shell>
      <div
        class={css.root}
        id='marketplace-root'
        data-init={serializeInitialData()}
        onload={browser.setupMarketplace}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Marketplace sidebar'
              title='Marketplace'
              count={activeListings.length}
              countId='mk-side-count'
            >
              <Sidebar
                activeListings={activeListings}
                isoCount={isoListings.length}
              />
            </WindowSidebar>
          }
          header={<Topbar />}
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
            <Catalog
              activeListings={activeListings}
              isoCount={isoListings.length}
            />

            <div
              class={css.detailWrap}
              id='mk-detail-wrap'
              onclick={browser.handleClick}
              onsubmit={browser.handleSubmit}
              hidden
            />
          </section>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}

export default MarketplaceView
