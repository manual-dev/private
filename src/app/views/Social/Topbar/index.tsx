import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export type SocialTopbarTab =
  'for-you' | 'following' | 'media' | 'saved'

function tabHref(tab: SocialTopbarTab): string {
  if (tab === 'saved') {
    return '/social/saved'
  }
  if (tab === 'for-you') {
    return '/social'
  }
  return `/social?tab=${encodeURIComponent(tab)}`
}

export async function Topbar({
  activeTab = 'for-you',
  density = 'comfortable'
}: {
  activeTab?: SocialTopbarTab
  density?: 'comfortable' | 'compact'
}) {
  const onlineCount = await api.getOnlineMemberCount()
  return (
    <WindowHeader
      leading={
        <div class={css.topbarLeft}>
          <h1 class={css.title}>Social</h1>
          <span class={css.liveMeta}>
            <span
              class={css.liveDot}
              aria-hidden='true'
            />
            <span>{String(onlineCount)} online</span>
          </span>
        </div>
      }
      actions={
        <div class={css.topbarRight}>
          <button
            action={api.toggleSocialDensity}
            class={css.actionIcon}
            data-variant='density'
            id='soc-density-toggle'
            title='Toggle compact density'
            aria-label='Toggle compact density'
            aria-pressed={density === 'compact' ? 'true' : 'false'}
          >
            <Icon
              name='rows'
              size={16}
            />
          </button>

          <button
            type='button'
            class={css.composeBtn}
            data-open-composer=''
            onclick={browser.openComposeDialog}
          >
            <Icon
              name='pencil-simple-line'
              size={14}
            />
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
        <a
          href={tabHref('for-you')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'for-you' ? 'true' : 'false'}
          data-tab='for-you'
        >
          For You
        </a>
        <a
          href={tabHref('following')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'following' ? 'true' : 'false'}
          data-tab='following'
        >
          Following
        </a>
        <a
          href={tabHref('media')}
          role='tab'
          class={css.tab}
          aria-selected={activeTab === 'media' ? 'true' : 'false'}
          data-tab='media'
        >
          Media
        </a>
        <a
          href={tabHref('saved')}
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
