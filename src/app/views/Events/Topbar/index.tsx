import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as eventsData from '../data.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

const VIEW_TABS = [
  { id: 'agenda', label: 'Agenda', icon: 'list' },
  { id: 'month', label: 'Month', icon: 'calendar-dots' },
  { id: 'week', label: 'Week', icon: 'grid-four' },
  { id: 'map', label: 'Map', icon: 'map-trifold' }
] as const

export function Topbar() {
  return (
    <WindowHeader
      actions={
        <>
          <label class={css.tzWrap} title='Display timezone'>
            <Icon name='clock' size={13} />
            <select
              id='ev-tz-select'
              class={css.tzSelect}
              aria-label='Timezone'
              onchange={topbarBrowser.changeTimezone}
            >
              {eventsData.TIMEZONES.map((tz) => (
                <option value={tz.id}>{tz.label}</option>
              ))}
            </select>
          </label>

          <button
            type='button'
            class={css.primaryBtn}
            id='ev-host-btn'
            onclick={topbarBrowser.showHostModal}
          >
            <Icon name='plus' size={14} />
            <span>Host</span>
          </button>
        </>
      }
    >
      <div
        class={css.viewTabs}
        id='ev-view-tabs'
        role='tablist'
        aria-label='Calendar view'
      >
        {VIEW_TABS.map((tab) => (
          <button
            type='button'
            role='tab'
            class={css.viewTab}
            data-view={tab.id}
            data-active={tab.id === 'agenda' ? 'true' : 'false'}
            aria-selected={tab.id === 'agenda' ? 'true' : 'false'}
            onclick={topbarBrowser.selectView}
          >
            <Icon name={tab.icon} size={14} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div class={css.periodNav}>
        <button
          type='button'
          class={css.iconBtn}
          data-size='sm'
          id='ev-prev-btn'
          aria-label='Previous period'
          onclick={topbarBrowser.prevPeriod}
        >
          <Icon name='caret-left' size={14} />
        </button>
        <button
          type='button'
          class={css.todayBtn}
          id='ev-today-btn'
          onclick={topbarBrowser.jumpToToday}
        >
          Today
        </button>
        <button
          type='button'
          class={css.iconBtn}
          data-size='sm'
          id='ev-next-btn'
          aria-label='Next period'
          onclick={topbarBrowser.nextPeriod}
        >
          <Icon name='caret-right' size={14} />
        </button>
        <span class={css.periodLabel} id='ev-period-label'>
          {eventsData.formatMonthShort(2026, 12)}
        </span>
      </div>
    </WindowHeader>
  )
}
