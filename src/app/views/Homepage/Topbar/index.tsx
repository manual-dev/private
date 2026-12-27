import { WindowHeader } from '../../Window/index.tsx'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

export function Topbar() {
  return (
    <WindowHeader
      actions={
        <button
          type='button'
          class={css.htBriefBtn}
          title='Play morning audio briefing'
          onclick={topbarBrowser.toggleBrief}
        >
          <span aria-hidden='true'>▶</span>
          <span>Briefing</span>
        </button>
      }
    >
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
            onclick={topbarBrowser.selectFilterTab}
          >
            All
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='talk'
            onclick={topbarBrowser.selectFilterTab}
          >
            Talk
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='read'
            onclick={topbarBrowser.selectFilterTab}
          >
            Read
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='gather'
            onclick={topbarBrowser.selectFilterTab}
          >
            Gather
          </button>
          <button
            type='button'
            class={css.htTab}
            data-home-filter='editions'
            onclick={topbarBrowser.selectFilterTab}
          >
            Editions
          </button>
        </div>
      </div>
    </WindowHeader>
  )
}
