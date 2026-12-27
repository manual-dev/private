import { getContext } from '#context'
import { Icon } from '#ui'
import { ARRIVAL_POSTS, SOCIAL_POSTS } from '../data.ts'
import { SocialLayout } from '../layout.tsx'
import * as postBrowser from '../Post/browser.ts'
import { PostEntry } from '../Post/index.tsx'
import { parseSocialQuery } from '../query.ts'
import * as css from '../style.css'

export const route = '/social/post/:id'

export function SocialPostView() {
  const ctx = getContext()
  const rawId = ctx.params.id ?? ''
  const postId = decodeURIComponent(rawId)
  const post =
    SOCIAL_POSTS.find((item) => item.id === postId) ??
    ARRIVAL_POSTS.find((item) => item.id === postId)
  const query = parseSocialQuery('for-you')

  if (!post) {
    ctx.statusCode = 404
    return (
      <SocialLayout activeTab='for-you' query={query} routeKind='post'>
        <div class={css.detailBar}>
          <a href='/social' class={css.detailBack}>
            <Icon name='arrow-left' size={14} />
            <span>Back to feed</span>
          </a>
        </div>
        <div class={css.empty}>
          <Icon name='tray' size={26} />
          <p>That note could not be found.</p>
          <a href='/social' class={css.emptyBtn}>
            Back to For You
          </a>
        </div>
      </SocialLayout>
    )
  }

  return (
    <SocialLayout activeTab='for-you' query={query} routeKind='post'>
      <div class={css.detailBar}>
        <a href='/social' class={css.detailBack}>
          <Icon name='arrow-left' size={14} />
          <span>Back to feed</span>
        </a>
        <span>Note thread</span>
      </div>

      <div
        class={css.feed}
        id='soc-feed'
        onclick={postBrowser.handleFeed}
        onsubmit={postBrowser.submitFeedForm}
      >
        <PostEntry post={post} defaultRepliesOpen />
      </div>
    </SocialLayout>
  )
}

export default SocialPostView
