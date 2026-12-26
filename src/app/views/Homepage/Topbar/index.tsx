import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

export function Topbar() {
  return (
    <div class={css.topbar}>
      <div class={css.htLeft}>
        <span class={css.htHeading}>Home</span>
        <div
          class={css.tabs}
          id='home-tabs'
          role='tablist'
          aria-label='Filter community pulse'
        >
          <span
            class={css.tabGlider}
            id='home-tab-glider'
            aria-hidden='true'
          />
          <button
            type='button'
            class={css.htTab}
            data-home-filter='all'
            data-active='true'
            onclick={browser.selectFilterTab}
          >
            All
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='talk'
            onclick={browser.selectFilterTab}
          >
            Talk
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='read'
            onclick={browser.selectFilterTab}
          >
            Read
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='gather'
            onclick={browser.selectFilterTab}
          >
            Gather
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='editions'
            onclick={browser.selectFilterTab}
          >
            Editions
          </button>
        </div>
      </div>

      <div class={css.htRight}>
        <button
          type='button'
          class={css.htBriefBtn}
          title='Play morning audio briefing'
          onclick={topbarBrowser.toggleBrief}
        >
          <span aria-hidden='true'>▶</span>
          <span>Briefing</span>
        </button>
        <button
          type='button'
          class={css.htDrawerBtn}
          aria-label='Open catch up panel'
          onclick={windowBrowser.openWindowAside}
        >
          <svg
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            stroke-width='1.8'
            stroke-linecap='round'
            aria-hidden='true'
          >
            <path d='M4 6h16M4 12h10M4 18h14' />
          </svg>
        </button>
      </div>
    </div>
  )
}
