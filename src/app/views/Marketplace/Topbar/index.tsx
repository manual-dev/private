import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import { CURRENCY_META, DEFAULT_BAG } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
const VIEW_TABS = [
  { id: 'grid', label: 'Browse', icon: 'grid-four' },
  { id: 'list', label: 'Ledger', icon: 'list' },
  { id: 'iso', label: 'Wanted', icon: 'magnifying-glass' }
] as const

export function Topbar() {
  return (
    <div class={css.topbar}>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.mobileOnly}`}
        aria-label='Toggle marketplace sidebar'
        onclick={windowBrowser.toggleWindowSidebar}
      >
        <Icon name='sidebar' size={16} />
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
            class={`${css.viewTab}${tab.id === 'grid' ? ` ${parentCss.active}` : ''}`}
            data-view={tab.id}
            aria-selected={tab.id === 'grid' ? 'true' : 'false'}
            onclick={topbarBrowser.selectViewTab}
          >
            <Icon name={tab.icon} size={14} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <span class={css.grow} />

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
        class={`${css.selectWrap} ${css.currWrap}`}
        title='Display currency'
      >
        <select
          id='mk-currency-select'
          class={css.select}
          aria-label='Currency'
          onchange={topbarBrowser.changeCurrency}
        >
          {Object.entries(CURRENCY_META).map(([code, meta]) => (
            <option value={code}>{meta.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class={`${parentCss.ghostBtn} ${parentCss.sm} ${css.bagBtn}`}
        id='mk-open-bag-btn'
        aria-label='Open bag'
        onclick={browser.openBag}
      >
        <Icon name='shopping-bag' size={14} />
        <span class={css.bagBtnLabel}>Bag</span>
        <span class={css.bagBtnCount} id='mk-bag-badge'>
          {DEFAULT_BAG.length}
        </span>
      </button>

      <button
        type='button'
        class={parentCss.primaryBtn}
        id='mk-post-btn'
        onclick={topbarBrowser.showPostModal}
      >
        <Icon name='plus' size={14} />
        <span>Post</span>
      </button>
    </div>
  )
}
