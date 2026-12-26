import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import { ONLINE_MEMBER_IDS } from '../data.ts'
import * as css from '../style.css'

export function Topbar() {
  return (
    <div class={css.topbar}>
      <div class={css.topbarLeft}>
        <h1 class={css.title}>Social</h1>
        <span class={css.liveMeta}>
          <span class={css.liveDot} aria-hidden='true' />
          <span>{String(ONLINE_MEMBER_IDS.length)} online</span>
        </span>
      </div>

      <div
        class={css.tabs}
        role='tablist'
        aria-label='Feeds'
        data-soc-tabs=''
      >
        <span
          class={css.tabGlider}
          data-soc-glider=''
          aria-hidden='true'
        />
        <button
          type='button'
          role='tab'
          class={`${css.tab} ${css.active}`}
          aria-selected='true'
          data-tab='for-you'
          onclick={browser.selectTab}
        >
          For You
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
          aria-selected='false'
          data-tab='following'
          onclick={browser.selectTab}
        >
          Following
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
          aria-selected='false'
          data-tab='media'
          onclick={browser.selectTab}
        >
          Media
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
          aria-selected='false'
          data-tab='saved'
          onclick={browser.selectTab}
        >
          Saved
        </button>
      </div>

      <div class={css.topbarRight}>
        <button
          type='button'
          class={`${css.iconBtn} ${css.densityBtn}`}
          id='soc-density-toggle'
          title='Toggle compact density'
          aria-label='Toggle compact density'
          aria-pressed='false'
          onclick={browser.toggleDensity}
        >
          <Icon name='rows' size={16} />
        </button>

        <button
          type='button'
          class={css.composeBtn}
          data-open-composer=''
          onclick={browser.openComposer}
        >
          <Icon name='pencil-simple-line' size={14} />
          <span>New post</span>
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileDiscover}`}
          aria-label='Open discover panel'
          title='Discover'
          onclick={windowBrowser.openWindowAside}
        >
          <Icon name='compass' size={17} />
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.desktopAside}`}
          aria-label='Toggle inspector panel'
          title='Toggle inspector'
          onclick={windowBrowser.toggleWindowAside}
        >
          <Icon name='sidebar-simple' size={17} />
        </button>
      </div>
    </div>
  )
}
