import { getContext } from '#context'
import { Icon } from '#ui'
import { SocialLayout } from '../layout.tsx'
import * as postBrowser from '../Post/browser.ts'
import { PostEntry } from '../Post/index.tsx'
import { getSocialMembers, getSocialPosts } from '../queries.ts'
import { parseSocialQuery } from '../query.ts'
import * as css from '../style.css'

export const route = '/social/post/:id'

export async function SocialPostView() {
  const ctx = getContext()
  const postId = decodeURIComponent(ctx.params.id ?? '')
  const [{ byId, list }, { posts }] = await Promise.all([
    getSocialMembers(),
    getSocialPosts({ postId })
  ])
  const post = posts[0]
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

      <div class={css.feed} id='soc-feed' onclick={postBrowser.handleFeed}>
        <PostEntry
          post={post}
          membersById={byId}
          memberList={list}
          defaultRepliesOpen
        />
      </div>
    </SocialLayout>
  )
}

export default SocialPostView
