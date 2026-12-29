import { getContext } from '#context'
import { Icon } from '#ui'
import { toggleFollowMember } from '../Aside/api.ts'
import { SocialLayout } from '../layout.tsx'
import * as postBrowser from '../Post/browser.ts'
import { PostEntry } from '../Post/index.tsx'
import {
  findSocialMemberByHandleOrId,
  getSocialMembers,
  getSocialPosts,
  SOCIAL_CURRENT_USER_ID
} from '../api.ts'
import { parseSocialQuery } from '../query.ts'
import * as css from '../style.css'

export const route = '/social/profile/:handle'

export async function SocialProfileView() {
  const ctx = getContext()
  const member = await findSocialMemberByHandleOrId(ctx.params.handle ?? '')
  const query = parseSocialQuery('for-you')

  if (!member) {
    ctx.statusCode = 404
    return (
      <SocialLayout activeTab='for-you' query={query} routeKind='profile'>
        <div class={css.detailBar}>
          <a href='/social' class={css.detailBack}>
            <Icon name='arrow-left' size={14} />
            <span>Back to feed</span>
          </a>
        </div>
        <div class={css.empty}>
          <Icon name='tray' size={26} />
          <p>Member not found.</p>
          <a href='/social' class={css.emptyBtn}>
            Back to For You
          </a>
        </div>
      </SocialLayout>
    )
  }

  const [{ byId, list }, { posts: authorPosts }] = await Promise.all([
    getSocialMembers(),
    getSocialPosts({ authorId: member.id })
  ])
  const isMe = member.id === SOCIAL_CURRENT_USER_ID
  const followerTotal = member.followers + (member.following ? 1 : 0)

  return (
    <SocialLayout
      activeTab='for-you'
      query={query}
      activeProfileId={member.id}
      routeKind='profile'
    >
      <div class={css.detailBar}>
        <a href='/social' class={css.detailBack}>
          <Icon name='arrow-left' size={14} />
          <span>Back to feed</span>
        </a>
        <span>
          {member.name} · {String(authorPosts.length)}{' '}
          {authorPosts.length === 1 ? 'note' : 'notes'}
        </span>
      </div>

      <section class={css.profileHeader}>
        <div
          class={css.profileBanner}
          style={`background-image:url("${member.banner}")`}
        />
        <div class={css.profileCardBody}>
          <div class={css.profileCardTop}>
            <img
              src={member.avatar}
              alt={member.name}
              class={css.profileCardAvatar}
            />
            {isMe ? null : (
              <button
                action={toggleFollowMember}
                data={{ memberId: member.id }}
                class={css.profileFollowBtn}
                data-follow-btn={member.id}
                data-following={member.following ? 'true' : 'false'}
                aria-pressed={member.following ? 'true' : 'false'}
              >
                {member.following ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <div class={css.profileCardIdentity}>
            <h2>{member.name}</h2>
            <span class={css.handle}>
              {member.handle}
              {member.role && member.role !== 'You' ? ` · ${member.role}` : ''}
            </span>
          </div>

          <p class={css.profileCardBio}>{member.bio}</p>

          <div class={css.profileCardMeta}>
            {member.location} · Joined {member.joined}
            {member.website ? ` · ${member.website}` : ''}
          </div>

          <div class={css.profileCardCounts}>
            <span>
              <strong>{String(member.followingCount)}</strong> following
            </span>
            <span>
              <strong>{String(followerTotal)}</strong> followers
            </span>
          </div>
        </div>
      </section>

      <div class={css.feed} id='soc-feed' onclick={postBrowser.handleFeed}>
        {authorPosts.map((post) => (
          <PostEntry post={post} membersById={byId} memberList={list} />
        ))}
      </div>

      <div
        class={css.empty}
        id='soc-empty'
        hidden={authorPosts.length > 0}
      >
        <Icon name='tray' size={26} />
        <p>{member.name} has not posted any notes yet.</p>
        <a href='/social' class={css.emptyBtn}>
          Back to For You
        </a>
      </div>
    </SocialLayout>
  )
}

export default SocialProfileView
