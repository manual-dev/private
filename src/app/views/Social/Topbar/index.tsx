import { Icon } from '#ui'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'
import { WindowHeader } from '../../Window/index.tsx'
import * as socialData from '../data.ts'
import { socialTabHref } from '../query.ts'

import type { SocialTab } from '../query.ts'

export function Topbar({ activeTab = 'for-you' }: { activeTab?: SocialTab }) {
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
        <a
          href={socialTabHref('for-you')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'for-you' ? 'true' : 'false'}
          data-tab='for-you'
        >
          For You
        </a>
        <a
          href={socialTabHref('following')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'following' ? 'true' : 'false'}
          data-tab='following'
        >
          Following
        </a>
        <a
          href={socialTabHref('media')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'media' ? 'true' : 'false'}
          data-tab='media'
        >
          Media
        </a>
        <a
          href={socialTabHref('saved')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'saved' ? 'true' : 'false'}
          data-tab='saved'
        >
          Saved
        </a>
      </div>
    </WindowHeader>
  )
}
