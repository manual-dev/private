import { getContext } from '#context'
import { Icon } from '#ui'
import { Composer } from './Composer/index.tsx'
import {
  ARRIVAL_POSTS,
  CURRENT_USER_ID,
  MEMBERS,
  SOCIAL_POSTS
} from './data.ts'
import {
  filterSocialPosts,
  hasSocialFilter,
  SocialLayout
} from './layout.tsx'
import * as postBrowser from './Post/browser.ts'
import { MediaGridTile, PostEntry } from './Post/index.tsx'
import { parseSocialQuery } from './query.ts'
import * as css from './style.css'

export const route = '/social'

export function SocialView() {
  const query = parseSocialQuery('for-you')
  const activeTab = query.tab === 'saved' ? 'for-you' : query.tab
  const effectiveQuery = { ...query, tab: activeTab }
  const currentUser = MEMBERS[CURRENT_USER_ID]
  const filteredPosts = filterSocialPosts(SOCIAL_POSTS, effectiveQuery)
  const filtering = hasSocialFilter(effectiveQuery)
  const showArrivals = activeTab === 'for-you' && !filtering
  const cookieHeader = getContext().request.headers.get('cookie') ?? ''
  const arrivalsShown = cookieHeader
    ? new Bun.CookieMap(cookieHeader).get('social_arrivals') === '1'
    : false
  const filterParts: string[] = []
  if (effectiveQuery.topic) {
    filterParts.push(`#${effectiveQuery.topic}`)
  }
  if (effectiveQuery.q) {
    filterParts.push(`"${effectiveQuery.q}"`)
  }
  const filterLabel = `${filterParts.join(' · ')} · ${filteredPosts.length} ${filteredPosts.length === 1 ? 'note' : 'notes'}`

  return (
    <SocialLayout
      activeTab={activeTab}
      query={effectiveQuery}
      routeKind='feed'
    >
      <Composer currentUser={currentUser} />

      <div
        class={css.subbar}
        id='soc-media-bar'
        hidden={activeTab !== 'media'}
      >
        <span>Visual archive</span>
        <div class={css.layoutToggle}>
          <button
            type='button'
            class={css.layoutBtn}
            data-media-view='stream'
            data-active='true'
            aria-pressed='true'
            onclick={postBrowser.selectMediaView}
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
            onclick={postBrowser.selectMediaView}
          >
            <Icon name='squares-four' size={13} />
            <span>Grid</span>
          </button>
        </div>
      </div>

      <div
        class={css.filterBanner}
        id='soc-filter-banner'
        hidden={!filtering}
      >
        <span id='soc-filter-text'>{filtering ? filterLabel : ''}</span>
        <a
          href='/social'
          class={css.filterClear}
          id='soc-filter-clear'
        >
          Clear
        </a>
      </div>

      <div
        class={css.mediaGrid}
        id='soc-media-grid'
        hidden
        onclick={postBrowser.handleFeed}
      >
        {filteredPosts.flatMap((post) => {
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

      {showArrivals ? (
        <div class={css.arrivalAnchor}>
          <button
            type='button'
            class={css.arrivalPill}
            id='soc-arrival-pill'
            hidden
            onclick={postBrowser.showNewArrivals}
          >
            <Icon name='arrow-up' size={13} />
            <span>2 new notes from Hana &amp; Daniel</span>
          </button>
        </div>
      ) : null}

      <div
        class={css.feed}
        id='soc-feed'
        onclick={postBrowser.handleFeed}
        onsubmit={postBrowser.submitFeedForm}
      >
        {showArrivals
          ? ARRIVAL_POSTS.map((post) => (
              <PostEntry post={post} isArrival={!arrivalsShown} />
            ))
          : null}
        {filteredPosts.map((post) => (
          <PostEntry post={post} />
        ))}
      </div>

      <div
        class={css.empty}
        id='soc-empty'
        hidden={filteredPosts.length > 0}
      >
        <Icon name='tray' size={26} />
        <p id='soc-empty-text'>No notes match this view yet.</p>
        <a href='/social' class={css.emptyBtn} id='soc-empty-reset'>
          Back to For You
        </a>
      </div>
    </SocialLayout>
  )
}

export default SocialView
