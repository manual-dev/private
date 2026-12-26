import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as topbarBrowser from './browser.ts'
import { ONLINE_MEMBER_IDS } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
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
          class={parentCss.tabGlider}
          data-soc-glider=''
          aria-hidden='true'
        />
        <button
          type='button'
          role='tab'
          class={`${parentCss.tab} ${parentCss.active}`}
          aria-selected='true'
          data-tab='for-you'
          onclick={topbarBrowser.selectTab}
        >
          For You
        </button>
        <button
          type='button'
          role='tab'
          class={parentCss.tab}
          aria-selected='false'
          data-tab='following'
          onclick={topbarBrowser.selectTab}
        >
          Following
        </button>
        <button
          type='button'
          role='tab'
          class={parentCss.tab}
          aria-selected='false'
          data-tab='media'
          onclick={topbarBrowser.selectTab}
        >
          Media
        </button>
        <button
          type='button'
          role='tab'
          class={parentCss.tab}
          aria-selected='false'
          data-tab='saved'
          onclick={topbarBrowser.selectTab}
        >
          Saved
        </button>
      </div>

      <div class={css.topbarRight}>
        <button
          type='button'
          class={`${parentCss.iconBtn} ${css.densityBtn}`}
          id='soc-density-toggle'
          title='Toggle compact density'
          aria-label='Toggle compact density'
          aria-pressed='false'
          onclick={topbarBrowser.toggleDensity}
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
          class={`${parentCss.iconBtn} ${css.mobileDiscover}`}
          aria-label='Open discover panel'
          title='Discover'
          onclick={windowBrowser.openWindowAside}
        >
          <Icon name='compass' size={17} />
        </button>

        <button
          type='button'
          class={`${parentCss.iconBtn} ${css.desktopAside}`}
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
