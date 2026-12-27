import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as marketplaceData from '../data.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

const VIEW_TABS = [
  { id: 'grid', label: 'Browse', icon: 'grid-four' },
  { id: 'list', label: 'Ledger', icon: 'list' },
  { id: 'iso', label: 'Wanted', icon: 'magnifying-glass' }
] as const

export function Topbar() {
  return (
    <WindowHeader
      actions={
        <>
          <label class={css.selectWrap} title='Sort listings'>
            <select
              id='mk-sort-select'
              class={css.select}
              aria-label='Sort listings'
              onchange={topbarBrowser.sortListings}
            >
              <option value='newest'>Newest</option>
              <option value='value'>Best value</option>
              <option value='price-asc'>Price: Low → High</option>
              <option value='price-desc'>Price: High → Low</option>
            </select>
          </label>

          <label
            class={css.selectWrap}
            data-variant='currency'
            title='Display currency'
          >
            <select
              id='mk-currency-select'
              class={css.select}
              aria-label='Currency'
              onchange={topbarBrowser.changeCurrency}
            >
              {Object.entries(marketplaceData.CURRENCY_META).map(([code, meta]) => (
                <option value={code}>{meta.label}</option>
              ))}
            </select>
          </label>

          <button
            type='button'
            class={css.ghostBtn}
            data-size='sm'
            data-variant='bag'
            id='mk-open-bag-btn'
            aria-label='Open bag'
            onclick={topbarBrowser.openBag}
          >
            <Icon name='shopping-bag' size={14} />
            <span class={css.bagBtnLabel}>Bag</span>
            <span class={css.bagBtnCount} id='mk-bag-badge'>
              {marketplaceData.DEFAULT_BAG.length}
            </span>
          </button>

          <button
            type='button'
            class={css.primaryBtn}
            id='mk-post-btn'
            onclick={topbarBrowser.showPostModal}
          >
            <Icon name='plus' size={14} />
            <span>Post</span>
          </button>
        </>
      }
    >
      <div
        class={css.viewTabs}
        role='tablist'
        aria-label='Marketplace view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={css.viewTab}
            data-view={tab.id}
            data-active={tab.id === 'grid' ? 'true' : 'false'}
            aria-selected={tab.id === 'grid' ? 'true' : 'false'}
            onclick={topbarBrowser.selectViewTab}
          >
            <Icon name={tab.icon} size={14} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </WindowHeader>
  )
}
