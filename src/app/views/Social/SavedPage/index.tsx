import { Icon } from '#ui'
import { SOCIAL_POSTS } from '../data.ts'
import {
  filterSocialPosts,
  SocialLayout
} from '../layout.tsx'
import * as postBrowser from '../Post/browser.ts'
import { PostEntry } from '../Post/index.tsx'
import { parseSocialQuery } from '../query.ts'
import * as css from '../style.css'

export const route = '/social/saved'

export function SocialSavedView() {
  const query = { ...parseSocialQuery('saved'), tab: 'saved' as const }
  const savedPosts = filterSocialPosts(SOCIAL_POSTS, query)

  return (
    <SocialLayout activeTab='saved' query={query} routeKind='saved'>
      <div class={css.detailBar}>
        <a href='/social' class={css.detailBack}>
          <Icon name='arrow-left' size={14} />
          <span>Feed</span>
        </a>
        <span>Saved notes ({String(savedPosts.length)})</span>
      </div>

      <div
        class={css.feed}
        id='soc-feed'
        onclick={postBrowser.handleFeed}
        onsubmit={postBrowser.submitFeedForm}
      >
        {savedPosts.map((post) => (
          <PostEntry post={post} />
        ))}
      </div>

      <div
        class={css.empty}
        id='soc-empty'
        hidden={savedPosts.length > 0}
      >
        <Icon name='tray' size={26} />
        <p id='soc-empty-text'>No bookmarked notes yet.</p>
        <a href='/social' class={css.emptyBtn} id='soc-empty-reset'>
          Back to For You
        </a>
      </div>
    </SocialLayout>
  )
}

export default SocialSavedView
