import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as socialData from '../data.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

export function Topbar() {
  return (
    <WindowHeader
      leading={
        <div class={css.topbarLeft}>
          <h1 class={css.title}>Social</h1>
          <span class={css.liveMeta}>
            <span class={css.liveDot} aria-hidden='true' />
            <span>{String(socialData.ONLINE_MEMBER_IDS.length)} online</span>
          </span>
        </div>
      }
      actions={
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
        </div>
      }
    >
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
    </WindowHeader>
  )
}
