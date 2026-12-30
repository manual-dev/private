import { Avatar } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

export interface ProfileHeaderMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  following: boolean
  bio: string
  location: string
  joined: string
  followers: number
  followingCount: number
  website?: string
}

export function ProfileHeader({
  member,
  isMe
}: {
  member: ProfileHeaderMember
  isMe: boolean
}) {
  const followerTotal = member.followers + (member.following ? 1 : 0)

  return (
    <section class={css.profileHeader}>
      <div
        class={css.profileBanner}
        style={`background-image:url("${member.banner}")`}
      />
      <div class={css.profileCardBody}>
        <div class={css.profileCardTop}>
          <Avatar
            src={member.avatar}
            alt={member.name}
            class={css.profileCardAvatar}
          />
          {isMe ? null : (
            <button
              action={api.toggleProfileFollow}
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
            {member.role && member.role !== 'You'
              ? ` · ${member.role}`
              : ''}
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
  )
}
