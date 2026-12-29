import { getContext } from '#context'
import { Icon } from '#ui'
import { Composer } from './Composer/index.tsx'
import {
  filterSocialPosts,
  hasSocialFilter,
  SocialLayout
} from './layout.tsx'
import * as postBrowser from './Post/browser.ts'
import { MediaGridTile, PostEntry } from './Post/index.tsx'
import { getSocialMembers, getSocialPosts } from './api.ts'
import { parseSocialQuery } from './href.ts'
import { revealSocialArrivals } from './Overlays/api.ts'
import * as css from './style.css'

export const route = '/social'

export async function SocialView() {
  const query = parseSocialQuery('for-you')
  const activeTab = query.tab === 'saved' ? 'for-you' : query.tab
  const effectiveQuery = { ...query, tab: activeTab }
  const [{ byId, list }, { posts, arrivals }] = await Promise.all([
    getSocialMembers(),
    getSocialPosts()
  ])
  const filteredPosts = filterSocialPosts(posts, byId, effectiveQuery)
  const filtering = hasSocialFilter(effectiveQuery)
  const showArrivals = activeTab === 'for-you' && !filtering
  const cookieHeader = getContext().request.headers.get('cookie') ?? ''
  const arrivalsShown = cookieHeader
    ? new Bun.CookieMap(cookieHeader).get('social_arrivals') === '1'
    : false
  const filterParts: string[] = []
  if (effectiveQuery.topic) filterParts.push(`#${effectiveQuery.topic}`)
  if (effectiveQuery.q) filterParts.push(`"${effectiveQuery.q}"`)
  const filterLabel = `${filterParts.join(' · ')} · ${filteredPosts.length} ${filteredPosts.length === 1 ? 'note' : 'notes'}`

  return (
    <SocialLayout activeTab={activeTab} query={effectiveQuery} routeKind='feed'>
      <Composer />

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
        <a href='/social' class={css.filterClear} id='soc-filter-clear'>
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
          const author = byId[post.authorId]
          if (!author || !post.photos) return []
          return post.photos.map((photo) => (
            <MediaGridTile
              post={post}
              photo={photo}
              authorName={author.name}
            />
          ))
        })}
      </div>

      {showArrivals && !arrivalsShown && arrivals.length > 0 ? (
        <div class={css.arrivalAnchor}>
          <button
            action={revealSocialArrivals}
            class={css.arrivalPill}
            id='soc-arrival-pill'
          >
            <Icon name='arrow-up' size={13} />
            <span>
              {arrivals.length} new {arrivals.length === 1 ? 'note' : 'notes'}
            </span>
          </button>
        </div>
      ) : null}

      <div
        class={css.feed}
        id='soc-feed'
        onclick={postBrowser.handleFeed}
      >
        {showArrivals && arrivalsShown
          ? arrivals.map((post) => (
              <PostEntry
                post={post}
                membersById={byId}
                memberList={list}
              />
            ))
          : null}
        {filteredPosts.map((post) => (
          <PostEntry post={post} membersById={byId} memberList={list} />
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
