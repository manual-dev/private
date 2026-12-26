import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import { TIMEZONES, formatMonthShort } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
const VIEW_TABS = [
  { id: 'agenda', label: 'Agenda', icon: 'list' },
  { id: 'month', label: 'Month', icon: 'calendar-dots' },
  { id: 'week', label: 'Week', icon: 'grid-four' },
  { id: 'map', label: 'Map', icon: 'map-trifold' }
] as const

export function Topbar() {
  return (
    <div class={css.topbar}>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.mobileOnly}`}
        aria-label='Toggle events sidebar'
        onclick={windowBrowser.toggleWindowSidebar}
      >
        <Icon name='sidebar' size={16} />
      </button>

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
            class={`${css.viewTab}${tab.id === 'agenda' ? ` ${parentCss.active}` : ''}`}
            data-view={tab.id}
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
          class={`${parentCss.iconBtn} ${parentCss.sm}`}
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
          class={`${parentCss.iconBtn} ${parentCss.sm}`}
          id='ev-next-btn'
          aria-label='Next period'
          onclick={topbarBrowser.nextPeriod}
        >
          <Icon name='caret-right' size={14} />
        </button>
        <span class={css.periodLabel} id='ev-period-label'>
          {formatMonthShort(2026, 12)}
        </span>
      </div>

      <span class={css.grow} />

      <label class={css.tzWrap} title='Display timezone'>
        <Icon name='clock' size={13} />
        <select
          id='ev-tz-select'
          class={css.tzSelect}
          aria-label='Timezone'
          onchange={topbarBrowser.changeTimezone}
        >
          {TIMEZONES.map((tz) => (
            <option value={tz.id}>{tz.label}</option>
          ))}
        </select>
      </label>

      <button
        type='button'
        class={`${parentCss.iconBtn} ${css.desktopOnly}`}
        id='ev-zen-btn'
        aria-label='Toggle inspector pane'
        title='Toggle inspector pane'
        onclick={topbarBrowser.toggleZen}
      >
        <Icon name='corners-out' size={15} />
      </button>

      <button
        type='button'
        class={`${parentCss.iconBtn} ${parentCss.mobileOnly}`}
        aria-label='Open event details'
        onclick={windowBrowser.openWindowAside}
      >
        <Icon name='sliders-horizontal' size={16} />
      </button>

      <button
        type='button'
        class={parentCss.primaryBtn}
        id='ev-host-btn'
        onclick={topbarBrowser.showHostModal}
      >
        <Icon name='plus' size={14} />
        <span>Host</span>
      </button>
    </div>
  )
}
