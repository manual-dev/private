import { Avatar, Icon } from '#ui'
import {
  CURRENT_USER_ID,
  getAsideMembers,
  getAsideTopics,
  toggleFollowMember
} from './api.ts'
import * as css from './style.css'

import type { AsideMember } from './api.ts'

const SUGGESTED_FOLLOW_IDS = ['hana', 'tomas', 'daniel']
const LEADING_AT_RE = /^@/

function profileHref(handle: string): string {
  return `/social/profile/${encodeURIComponent(handle.replace(LEADING_AT_RE, ''))}`
}

function MemberAvatar({
  member,
  size = 'md',
  showOnline = false
}: {
  member: AsideMember
  size?: 'sm' | 'md'
  showOnline?: boolean
}) {
  return (
    <span class={css.avWrap}>
      <Avatar
        src={member.avatar}
        alt={member.name}
        class={css.memberPortrait}
        data-size={size}
        data-illus={member.illustrated ? 'true' : 'false'}
        loading='lazy'
      />
      {showOnline && member.online ? (
        <span
          class={css.onlineDot}
          aria-hidden='true'
        />
      ) : null}
    </span>
  )
}

export async function AsideTitle({
  activeProfileId = ''
}: {
  activeProfileId?: string
}) {
  const { byId } = activeProfileId
    ? await getAsideMembers()
    : { byId: {} as Record<string, AsideMember> }
  const activeProfile = activeProfileId
    ? byId[activeProfileId]
    : undefined

  return (
    <div class={css.asideTitleGroup}>
      <a
        href='/social'
        class={css.asideBack}
        id='soc-aside-back'
        aria-label='Back to Discover'
        hidden={!activeProfile}
      >
        <Icon
          name='arrow-left'
          size={15}
        />
      </a>
      <span
        class={css.asideTitle}
        id='soc-aside-title'
      >
        {activeProfile ? activeProfile.name : 'Discover'}
      </span>
    </div>
  )
}

export async function Aside({
  topic: activeTopic,
  q,
  activeProfileId = ''
}: {
  topic: string
  q: string
  activeProfileId?: string
}) {
  const [{ byId, onlineIds }, topics] = await Promise.all([
    getAsideMembers(),
    getAsideTopics()
  ])
  const activeProfile = activeProfileId
    ? byId[activeProfileId]
    : undefined
  const isMe = activeProfile?.id === CURRENT_USER_ID
  const profileHandleLine = activeProfile
    ? `${activeProfile.handle}${activeProfile.role && activeProfile.role !== 'You' ? ` · ${activeProfile.role}` : ''}`
    : ''
  const profileMetaLine = activeProfile
    ? `${activeProfile.location} · Joined ${activeProfile.joined}${activeProfile.website ? ` · ${activeProfile.website}` : ''}`
    : ''
  const profileFollowers = activeProfile
    ? activeProfile.followers + (activeProfile.following ? 1 : 0)
    : 0

  return (
    <div class={css.asideShell}>
      <div
        class={css.aside}
        id='soc-discover-pane'
        hidden={Boolean(activeProfile)}
      >
        <div class={css.searchWrap}>
          <Icon
            name='magnifying-glass'
            size={15}
            class={css.searchIc}
          />
          <input
            type='search'
            class={css.search}
            id='soc-search'
            value={q}
            placeholder='Search notes, @people, #topics'
            aria-label='Search social feed'
          />
          <kbd class={css.searchKbd}>/</kbd>
        </div>

        <section class={css.panel}>
          <div class={css.panelHead}>
            <h2>Online</h2>
            <span class={css.panelMeta}>Now</span>
          </div>
          <div class={css.onlineRow}>
            {onlineIds.map((id) => {
              const member = byId[id]
              if (!member) {
                return null
              }
              return (
                <a
                  href={profileHref(member.handle)}
                  class={css.onlineBtn}
                  data-open-profile={id}
                  data-selected={
                    activeProfile?.id === id ? 'true' : 'false'
                  }
                  title={`${member.name} (${member.handle})`}
                  aria-label={`View ${member.name}'s profile`}
                >
                  <MemberAvatar
                    member={member}
                    size='md'
                    showOnline
                  />
                  <span class={css.onlineFirst}>
                    {member.name.split(' ')[0]}
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.panel}>
          <div class={css.panelHead}>
            <h2>Active topics</h2>
            <span class={css.panelMeta}>24h</span>
          </div>
          <div class={css.topics}>
            {topics.map((topic) => {
              const isSelected =
                activeTopic === topic.tag.toLowerCase()
              const href = isSelected
                ? '/social'
                : `/social?topic=${encodeURIComponent(topic.tag.toLowerCase())}`
              return (
                <a
                  href={href}
                  class={css.topicRow}
                  data-soc-topic=''
                  data-filter-tag={topic.tag}
                  data-selected={isSelected ? 'true' : 'false'}
                >
                  <span class={css.topicMain}>
                    <strong class={css.topicName}>
                      #{topic.tag}
                    </strong>
                    <span class={css.topicCat}>{topic.category}</span>
                  </span>
                  <span class={css.topicRight}>
                    <span
                      class={css.spark}
                      aria-hidden='true'
                    >
                      <span style={`width:${topic.trend}%`} />
                    </span>
                    <span class={css.topicCount}>
                      {String(topic.posts)}
                    </span>
                  </span>
                </a>
              )
            })}
          </div>
        </section>

        <section class={css.panel}>
          <div class={css.panelHead}>
            <h2>People</h2>
          </div>
          <div class={css.followList}>
            {SUGGESTED_FOLLOW_IDS.map((id) => {
              const member = byId[id]
              if (!member) {
                return null
              }
              return (
                <div
                  class={css.followRow}
                  data-follow-card={id}
                >
                  <a
                    href={profileHref(member.handle)}
                    class={css.followInfo}
                    data-open-profile={id}
                  >
                    <MemberAvatar
                      member={member}
                      size='sm'
                    />
                    <span class={css.followText}>
                      <strong>{member.name}</strong>
                      <span>{member.handle}</span>
                    </span>
                  </a>
                  <button
                    action={toggleFollowMember}
                    data={{ memberId: id }}
                    class={css.followBtn}
                    data-following={
                      member.following ? 'true' : 'false'
                    }
                    data-follow-btn={id}
                    aria-pressed={member.following ? 'true' : 'false'}
                  >
                    {member.following ? 'Following' : 'Follow'}
                  </button>
                </div>
              )
            })}
          </div>
        </section>

        <p class={css.asideNote}>
          Type <code>@</code> to mention or <code>#</code> to
          topic-link inline while writing. Press <code>N</code> to
          compose.
        </p>
      </div>

      <div
        class={css.profilePane}
        id='soc-profile-pane'
        hidden={!activeProfile}
      >
        {activeProfile ? (
          <>
            <div
              class={css.profBanner}
              id='soc-prof-banner'
              style={`background-image:url("${activeProfile.banner}")`}
            />
            <div class={css.profBody}>
              <div class={css.profTop}>
                <Avatar
                  class={css.profAvatar}
                  id='soc-prof-avatar'
                  src={activeProfile.avatar}
                  alt={activeProfile.name}
                />
                {!isMe ? (
                  <button
                    action={toggleFollowMember}
                    data={{ memberId: activeProfile.id }}
                    class={css.followBtn}
                    id='soc-prof-follow'
                    data-follow-btn={activeProfile.id}
                    data-following={
                      activeProfile.following ? 'true' : 'false'
                    }
                    aria-pressed={
                      activeProfile.following ? 'true' : 'false'
                    }
                  >
                    {activeProfile.following ? 'Following' : 'Follow'}
                  </button>
                ) : null}
              </div>

              <div class={css.profIdentity}>
                <strong id='soc-prof-name'>
                  {activeProfile.name}
                </strong>
                <span
                  class={css.handle}
                  id='soc-prof-handle'
                >
                  {profileHandleLine}
                </span>
              </div>

              <p
                class={css.profBio}
                id='soc-prof-bio'
              >
                {activeProfile.bio}
              </p>

              <div
                class={css.profMeta}
                id='soc-prof-meta'
              >
                {profileMetaLine}
              </div>

              <div class={css.profCounts}>
                <span>
                  <strong id='soc-prof-following'>
                    {String(activeProfile.followingCount)}
                  </strong>{' '}
                  following
                </span>
                <span>
                  <strong id='soc-prof-followers'>
                    {String(profileFollowers)}
                  </strong>{' '}
                  followers
                </span>
              </div>

              <div class={css.profActions}>
                <a
                  href={profileHref(activeProfile.handle)}
                  class={css.emptyBtn}
                  id='soc-prof-show-posts'
                >
                  View profile
                </a>
                <a
                  href='/social'
                  class={css.emptyBtn}
                  id='soc-prof-clear'
                >
                  All posts
                </a>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
