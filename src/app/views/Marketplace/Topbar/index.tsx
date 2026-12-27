import { Icon } from '#ui'

import { WindowHeader } from '../../Window/index.tsx'
import * as marketplaceData from '../data.ts'
import { buildMarketHref } from '../query.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

import type { MarketView } from '../data.ts'
import type { MarketQueryState } from '../query.ts'

const VIEW_TABS = [
  { id: 'grid', label: 'Browse', icon: 'grid-four', path: '/marketplace' },
  {
    id: 'list',
    label: 'Ledger',
    icon: 'list',
    path: '/marketplace/ledger'
  },
  {
    id: 'iso',
    label: 'Wanted',
    icon: 'magnifying-glass',
    path: '/marketplace/wanted'
  }
] as const

export function Topbar({
  activeView,
  query
}: {
  activeView: MarketView | 'detail'
  query: MarketQueryState
}) {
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
              <option
                value='newest'
                selected={query.sort === 'newest'}
              >
                Newest
              </option>
              <option
                value='value'
                selected={query.sort === 'value'}
              >
                Best value
              </option>
              <option
                value='price-asc'
                selected={query.sort === 'price-asc'}
              >
                Price: Low → High
              </option>
              <option
                value='price-desc'
                selected={query.sort === 'price-desc'}
              >
                Price: High → Low
              </option>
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
              {Object.entries(marketplaceData.CURRENCY_META).map(
                ([code, meta]) => (
                  <option
                    value={code}
                    selected={query.currency === code}
                  >
                    {meta.label}
                  </option>
                )
              )}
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
      <nav
        class={css.viewTabs}
        aria-label='Marketplace view'
      >
        {VIEW_TABS.map((tab) => {
          const active = activeView === tab.id
          const href = buildMarketHref(
            tab.path,
            tab.id === 'iso' ? { ...query, mode: 'all' } : query
          )

          return (
            <a
              href={href}
              class={css.viewTab}
              data-view={tab.id}
              data-active={active ? 'true' : 'false'}
              aria-current={active ? 'page' : undefined}
            >
              <Icon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </a>
          )
        })}
      </nav>
    </WindowHeader>
  )
}
