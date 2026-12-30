import { Icon } from '#ui'

import { WindowHeader } from '../../Window/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

const CURRENCY_LABELS: Record<string, string> = {
  USD: 'USD · $',
  EUR: 'EUR · €',
  GBP: 'GBP · £'
}

const VIEW_TABS = [
  {
    id: 'grid',
    label: 'Browse',
    icon: 'grid-four',
    path: '/marketplace'
  },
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

export interface TopbarQueryState {
  mode: string
  category: string
  city: string
  fulfillment: string
  search: string
  belowTypicalOnly: boolean
  oboOnly: boolean
  sort: string
  currency: string
  seller: string
}

function buildMarketHref(
  basePath: string,
  query: TopbarQueryState,
  overrides: Partial<TopbarQueryState> = {}
): string {
  const next: TopbarQueryState = { ...query, ...overrides }
  const params = new URLSearchParams()

  if (next.mode !== 'all') params.set('mode', next.mode)
  if (next.category !== 'all') params.set('category', next.category)
  if (next.city !== 'all') params.set('city', next.city)
  if (next.fulfillment !== 'all')
    params.set('fulfillment', next.fulfillment)
  if (next.search.trim()) params.set('q', next.search.trim())
  if (next.belowTypicalOnly) params.set('value', '1')
  if (next.oboOnly) params.set('obo', '1')
  if (next.seller) params.set('seller', next.seller)
  if (next.sort !== 'newest') params.set('sort', next.sort)
  if (next.currency !== 'USD') params.set('currency', next.currency)

  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function Topbar({
  activeView,
  query,
  bagCount
}: {
  activeView: string
  query: TopbarQueryState
  bagCount: number
}) {
  return (
    <WindowHeader
      actions={
        <>
          <label
            class={css.selectWrap}
            title='Sort listings'
          >
            <select
              id='mk-sort-select'
              class={css.select}
              aria-label='Sort listings'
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
            >
              {Object.entries(CURRENCY_LABELS).map(
                ([code, label]) => (
                  <option
                    value={code}
                    selected={query.currency === code}
                  >
                    {label}
                  </option>
                )
              )}
            </select>
          </label>

          <button
            type='button'
            class={css.actionGhost}
            data-size='sm'
            data-variant='bag'
            id='mk-open-bag-btn'
            aria-label='Open bag'
            onclick={browser.openBagDrawer}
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
              {bagCount}
            </span>
          </button>

          <button
            type='button'
            class={css.actionPrimary}
            id='mk-post-btn'
            onclick={browser.openSellModal}
          >
            <Icon
              name='plus'
              size={14}
            />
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
              <Icon
                name={tab.icon}
                size={14}
              />
              <span>{tab.label}</span>
            </a>
          )
        })}
      </nav>
    </WindowHeader>
  )
}
