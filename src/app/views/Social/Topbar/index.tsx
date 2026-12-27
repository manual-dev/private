import { Icon } from '#ui'
import * as socialData from '../data.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

export function Topbar() {
  return (
    <div class={css.topbar}>
      <div class={css.topbarLeft}>
        <h1 class={css.title}>Social</h1>
        <span class={css.liveMeta}>
          <span class={css.liveDot} aria-hidden='true' />
          <span>{String(socialData.ONLINE_MEMBER_IDS.length)} online</span>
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
          class={css.tab}
          aria-selected='true'
          data-tab='for-you'
          onclick={topbarBrowser.selectTab}
        >
          For You
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
          aria-selected='false'
          data-tab='following'
          onclick={topbarBrowser.selectTab}
        >
          Following
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
          aria-selected='false'
          data-tab='media'
          onclick={topbarBrowser.selectTab}
        >
          Media
        </button>
        <button
          type='button'
          role='tab'
          class={css.tab}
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
          class={css.iconBtn}
          data-variant='density'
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
          onclick={topbarBrowser.openComposer}
        >
          <Icon name='pencil-simple-line' size={14} />
          <span>New post</span>
        </button>

        <button
          type='button'
          class={css.iconBtn}
          data-variant='mobile-discover'
          aria-label='Open discover panel'
          title='Discover'
          onclick={topbarBrowser.openAside}
        >
          <Icon name='compass' size={17} />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          data-variant='desktop-aside'
          aria-label='Toggle inspector panel'
          title='Toggle inspector'
          onclick={topbarBrowser.toggleAside}
        >
          <Icon name='sidebar-simple' size={17} />
        </button>
      </div>
    </div>
  )
}
