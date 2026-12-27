import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { Aside, AsideTitle } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import {
  ARRIVAL_POSTS,
  CURRENT_USER_ID,
  MEMBERS,
  MEMBER_LIST,
  SOCIAL_POSTS,
  TRENDING_TOPICS
} from './data.ts'
import { Overlays } from './Overlays/index.tsx'
import { MediaGridTile, PostEntry } from './Post/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export const route = '/social'

export function SocialView() {
  const currentUser = MEMBERS[CURRENT_USER_ID]
  const memberPayload = MEMBER_LIST.map((m) => ({
    id: m.id,
    name: m.name,
    handle: m.handle,
    role: m.role ?? '',
    avatar: m.avatar,
    banner: m.banner,
    online: Boolean(m.online),
    illustrated: Boolean(m.illustrated),
    following: m.following,
    bio: m.bio,
    location: m.location,
    joined: m.joined,
    followers: m.followers,
    followingCount: m.followingCount,
    website: m.website ?? ''
  }))
  const topicsPayload = TRENDING_TOPICS.map((t) => t.tag)

  return (
    <Shell>
      <div
        class={css.root}
        id='social-root'
        data-density='comfortable'
        data-media-layout='stream'
        data-members={JSON.stringify(memberPayload)}
        data-topics={JSON.stringify(topicsPayload)}
        onload={browser.setupSocial}
      >
        <Window
          header={<Topbar />}
          context={
            <WindowContext
              label='Discover panel'
              head={<AsideTitle />}
              flush
            >
              <Aside />
            </WindowContext>
          }
        >
          <div class={css.streamWrap}>
            <div class={css.column}>
              <Composer currentUser={currentUser} />

              <div class={css.subbar} id='soc-media-bar' hidden>
                <span>Visual archive</span>
                <div class={css.layoutToggle}>
                  <button
                    type='button'
                    class={css.layoutBtn}
                    data-media-view='stream'
                    data-active='true'
                    aria-pressed='true'
                    onclick={browser.selectMediaView}
                  >
                    <Icon name='rows' size={13} />
                    <span>Stream</span>
                  </button>
                  <button
                    type='button'
                    class={css.layoutBtn}
                    data-media-view='grid'
                    data-active='false'
                    aria-pressed='false'
                    onclick={browser.selectMediaView}
                  >
                    <Icon name='squares-four' size={13} />
                    <span>Grid</span>
                  </button>
                </div>
              </div>

              <div
                class={css.filterBanner}
                id='soc-filter-banner'
                hidden
              >
                <span id='soc-filter-text' />
                <button
                  type='button'
                  class={css.filterClear}
                  id='soc-filter-clear'
                  onclick={browser.clearActiveFilter}
                >
                  Clear
                </button>
              </div>

              <div
                class={css.mediaGrid}
                id='soc-media-grid'
                hidden
                onclick={browser.handleFeed}
              >
                {SOCIAL_POSTS.flatMap((post) => {
                  const author = MEMBERS[post.authorId]
                  if (!author || !post.photos) {
                    return []
                  }
                  return post.photos.map((photo) => (
                    <MediaGridTile
                      post={post}
                      photo={photo}
                      authorName={author.name}
                    />
                  ))
                })}
              </div>

              <button
                type='button'
                class={css.arrivalPill}
                id='soc-arrival-pill'
                hidden
                onclick={browser.showNewArrivals}
              >
                <Icon name='arrow-up' size={13} />
                <span>2 new notes from Hana &amp; Daniel</span>
              </button>

              <div
                class={css.feed}
                id='soc-feed'
                onclick={browser.handleFeed}
                onsubmit={browser.submitFeedForm}
              >
                {ARRIVAL_POSTS.map((post) => (
                  <PostEntry post={post} isArrival />
                ))}
                {SOCIAL_POSTS.map((post) => (
                  <PostEntry post={post} />
                ))}
              </div>

              <div class={css.empty} id='soc-empty' hidden>
                <Icon name='tray' size={26} />
                <p id='soc-empty-text'>
                  No notes match this view yet.
                </p>
                <button
                  type='button'
                  class={css.emptyBtn}
                  id='soc-empty-reset'
                  onclick={browser.resetFeedFilters}
                >
                  Back to For You
                </button>
              </div>
            </div>
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}

export default SocialView
