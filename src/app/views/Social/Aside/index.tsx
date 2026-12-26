import { Icon } from '#ui'
import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as asideBrowser from './browser.ts'
import {
  MEMBERS,
  ONLINE_MEMBER_IDS,
  SUGGESTED_FOLLOW_IDS,
  TRENDING_TOPICS
} from '../data.ts'
import { MemberAvatar } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function AsideHead() {
  return (
    <div class={css.asideHead}>
      <div class={css.asideTitleGroup}>
        <button
          type='button'
          class={css.asideBack}
          id='soc-aside-back'
          aria-label='Back to Discover'
          hidden
          onclick={asideBrowser.closeProfile}
        >
          <Icon name='arrow-left' size={15} />
        </button>
        <span class={css.asideTitle} id='soc-aside-title'>
          Discover
        </span>
      </div>
      <button
        type='button'
        class={`${parentCss.iconBtn} ${css.asideClose}`}
        aria-label='Close panel'
        onclick={windowBrowser.closeWindowDrawers}
      >
        <Icon name='x' size={15} />
      </button>
    </div>
  )
}

export function Aside() {
  return (
    <div class={css.asideShell}>
      <div class={css.aside} id='soc-discover-pane'>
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
            placeholder='Search notes, @people, #topics'
            aria-label='Search social feed'
            oninput={asideBrowser.searchFeed}
          />
          <kbd class={css.searchKbd}>/</kbd>
        </div>

        <section class={css.panel}>
          <div class={css.panelHead}>
            <h2>Online</h2>
            <span class={css.panelMeta}>Now</span>
          </div>
          <div class={css.onlineRow}>
            {ONLINE_MEMBER_IDS.map((id) => {
              const member = MEMBERS[id]
              if (!member) {
                return null
              }
              return (
                <button
                  type='button'
                  class={parentCss.onlineBtn}
                  data-open-profile={id}
                  title={`${member.name} (${member.handle})`}
                  aria-label={`View ${member.name}'s profile`}
                  onclick={browser.openProfile}
                >
                  <MemberAvatar
                    member={member}
                    size='md'
                    showOnline
                  />
                  <span class={css.onlineFirst}>
                    {member.name.split(' ')[0]}
                  </span>
                </button>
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
            {TRENDING_TOPICS.map((topic) => (
              <button
                type='button'
                class={parentCss.topicRow}
                data-filter-tag={topic.tag}
                onclick={asideBrowser.filterByTag}
              >
                <span class={css.topicMain}>
                  <strong class={parentCss.topicName}>#{topic.tag}</strong>
                  <span class={css.topicCat}>{topic.category}</span>
                </span>
                <span class={css.topicRight}>
                  <span class={css.spark} aria-hidden='true'>
                    <span style={`width:${topic.trend}%`} />
                  </span>
                  <span class={css.topicCount}>
                    {String(topic.posts)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section class={css.panel}>
          <div class={css.panelHead}>
            <h2>People</h2>
          </div>
          <div class={css.followList}>
            {SUGGESTED_FOLLOW_IDS.map((id) => {
              const member = MEMBERS[id]
              if (!member) {
                return null
              }
              return (
                <div class={css.followRow} data-follow-card={id}>
                  <button
                    type='button'
                    class={css.followInfo}
                    data-open-profile={id}
                    onclick={browser.openProfile}
                  >
                    <MemberAvatar member={member} size='sm' />
                    <span class={css.followText}>
                      <strong>{member.name}</strong>
                      <span>{member.handle}</span>
                    </span>
                  </button>
                  <button
                    type='button'
                    class={
                      member.following
                        ? `${css.followBtn} ${css.following}`
                        : css.followBtn
                    }
                    data-follow-btn={id}
                    aria-pressed={member.following ? 'true' : 'false'}
                    onclick={asideBrowser.toggleFollow}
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

      <div class={css.profilePane} id='soc-profile-pane' hidden>
        <div class={css.profBanner} id='soc-prof-banner' />
        <div class={css.profBody}>
          <div class={css.profTop}>
            <img
              class={css.profAvatar}
              id='soc-prof-avatar'
              alt=''
            />
            <button
              type='button'
              class={css.followBtn}
              id='soc-prof-follow'
              onclick={asideBrowser.toggleFollow}
            >
              Follow
            </button>
          </div>

          <div class={css.profIdentity}>
            <strong id='soc-prof-name' />
            <span class={parentCss.handle} id='soc-prof-handle' />
          </div>

          <p class={css.profBio} id='soc-prof-bio' />

          <div class={css.profMeta} id='soc-prof-meta' />

          <div class={css.profCounts}>
            <span>
              <strong id='soc-prof-following'>0</strong> following
            </span>
            <span>
              <strong id='soc-prof-followers'>0</strong> followers
            </span>
          </div>

          <div class={css.profActions}>
            <button
              type='button'
              class={parentCss.profFilter}
              id='soc-prof-show-posts'
              onclick={asideBrowser.filterProfilePosts}
            >
              Filter stream
            </button>
            <button
              type='button'
              class={`${parentCss.profFilter} ${parentCss.active}`}
              id='soc-prof-clear'
              onclick={asideBrowser.clearProfileFilter}
            >
              All posts
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
