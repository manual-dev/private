import { getContext } from '#context'
import { Icon } from '#ui'
import { Lightbox } from '#sense'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { AltPopover } from './AltPopover/index.tsx'
import { ArrivalsBanner } from './ArrivalsBanner/index.tsx'
import { Aside, AsideTitle } from './Aside/index.tsx'
import { ComposeDialog } from './ComposeDialog/index.tsx'
import { Composer } from './Composer/index.tsx'
import { MediaBar } from './MediaBar/index.tsx'
import { MediaGridTile, PostEntry } from './Post/index.tsx'
import { ProfileHeader } from './ProfileHeader/index.tsx'
import { Topbar } from './Topbar/index.tsx'
import * as api from './api.ts'
import * as css from './style.css'

import type { SocialPost } from './api.ts'
import type { SocialMember } from './api.ts'

export type SocialTab = 'for-you' | 'following' | 'media' | 'saved'
export type SocialRouteKind = 'feed' | 'saved' | 'post' | 'profile'

const VALID_TABS = new Set<SocialTab>([
  'for-you',
  'following',
  'media',
  'saved'
])
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g

function parseQuery(defaultTab: SocialTab): {
  tab: SocialTab
  topic: string
  q: string
} {
  const url = new URL(getContext().request.url)
  const sp = url.searchParams
  const rawTab = (sp.get('tab') ?? defaultTab).toLowerCase()
  const tab = VALID_TABS.has(rawTab as SocialTab)
    ? (rawTab as SocialTab)
    : defaultTab
  return {
    tab,
    topic: (sp.get('topic') ?? '').trim().toLowerCase(),
    q: (sp.get('q') ?? '').trim()
  }
}

function extractInlineTags(post: SocialPost): string[] {
  const tags = new Set<string>()
  const sources = [
    post.text,
    ...(post.threadNotes?.map((note) => note.text) ?? [])
  ]
  for (const text of sources) {
    TAG_EXTRACT_RE.lastIndex = 0
    let match = TAG_EXTRACT_RE.exec(text)
    while (match) {
      tags.add(match[1].toLowerCase())
      match = TAG_EXTRACT_RE.exec(text)
    }
  }
  return Array.from(tags)
}

function filterPosts(
  posts: SocialPost[],
  membersById: Record<string, SocialMember>,
  query: { tab: SocialTab; topic: string; q: string }
): SocialPost[] {
  const needle = query.q.trim().toLowerCase()
  return posts.filter((post) => {
    const author = membersById[post.authorId]
    if (!author) {
      return false
    }
    if (query.tab === 'following' && !author.following) {
      return false
    }
    if (
      query.tab === 'media' &&
      !(post.photos && post.photos.length > 0)
    ) {
      return false
    }
    if (query.tab === 'saved' && !post.defaultSaved) {
      return false
    }
    const tags = extractInlineTags(post)
    if (query.topic && !tags.includes(query.topic)) {
      return false
    }
    if (needle) {
      const searchText = [
        author.name,
        author.handle,
        post.text,
        ...(post.threadNotes?.map((note) => note.text) ?? []),
        tags.join(' '),
        post.link?.title ?? '',
        post.code?.filename ?? ''
      ]
        .join(' ')
        .toLowerCase()
      if (!searchText.includes(needle)) {
        return false
      }
    }
    return true
  })
}

export async function SocialLayout({
  mode,
  postId = '',
  profileId = ''
}: {
  mode: SocialRouteKind
  postId?: string
  profileId?: string
}) {
  const defaultTab: SocialTab = mode === 'saved' ? 'saved' : 'for-you'
  const rawQuery = parseQuery(defaultTab)
  let activeTab: SocialTab = 'for-you'
  if (mode === 'saved') {
    activeTab = 'saved'
  } else if (mode === 'feed' && rawQuery.tab !== 'saved') {
    activeTab = rawQuery.tab
  }
  const query = { ...rawQuery, tab: activeTab }

  const cookieHeader =
    getContext().request.headers.get('cookie') ?? ''
  const cookies = cookieHeader
    ? new Bun.CookieMap(cookieHeader)
    : null
  const density: 'comfortable' | 'compact' =
    cookies?.get('social_density') === 'compact'
      ? 'compact'
      : 'comfortable'
  const arrivalsShown = cookies?.get('social_arrivals') === '1'

  let postQuery: { postId?: string; authorId?: string } | undefined
  if (mode === 'post' && postId) {
    postQuery = { postId }
  } else if (mode === 'profile' && profileId) {
    postQuery = { authorId: profileId }
  }

  const [{ byId, list }, { posts, arrivals }] = await Promise.all([
    api.getSocialMembers(),
    api.getSocialPosts(postQuery)
  ])

  const filtering = Boolean(query.topic || query.q.trim())
  const filteredPosts =
    mode === 'feed' || mode === 'saved'
      ? filterPosts(posts, byId, query)
      : posts
  const showArrivals =
    mode === 'feed' && activeTab === 'for-you' && !filtering
  const filterParts: string[] = []
  if (query.topic) {
    filterParts.push(`#${query.topic}`)
  }
  if (query.q) {
    filterParts.push(`"${query.q}"`)
  }
  const filterLabel = `${filterParts.join(' · ')} · ${filteredPosts.length} ${filteredPosts.length === 1 ? 'note' : 'notes'}`
  const profileMember =
    mode === 'profile' ? byId[profileId] : undefined

  return (
    <Shell>
      <div
        class={css.root}
        id='social-root'
        data-density={density}
        data-arrivals-shown={arrivalsShown ? 'true' : 'false'}
        data-media-layout='stream'
        data-tab={activeTab}
        data-topic={query.topic}
        data-q={query.q}
        data-profile-id={profileId}
        data-route-mode='true'
        data-route-kind={mode}
      >
        <Window
          header={
            <Topbar
              activeTab={activeTab}
              density={density}
            />
          }
          context={
            <WindowContext
              label='Discover panel'
              head={<AsideTitle activeProfileId={profileId} />}
              flush
            >
              <Aside
                topic={query.topic}
                q={query.q}
                activeProfileId={profileId}
              />
            </WindowContext>
          }
        >
          <div class={css.streamWrap}>
            <div class={css.column}>
              {mode === 'feed' ? (
                <>
                  <Composer />
                  <MediaBar hidden={activeTab !== 'media'} />
                  <div
                    class={css.filterBanner}
                    id='soc-filter-banner'
                    hidden={!filtering}
                  >
                    <span id='soc-filter-text'>
                      {filtering ? filterLabel : ''}
                    </span>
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
                  >
                    {filteredPosts.flatMap((post) => {
                      const author = byId[post.authorId]
                      if (!author || !post.photos) {
                        return []
                      }
                      return post.photos.map((photo) => (
                        <MediaGridTile
                          postId={post.id}
                          photo={photo}
                          authorName={author.name}
                        />
                      ))
                    })}
                  </div>
                  {showArrivals && !arrivalsShown ? (
                    <ArrivalsBanner count={arrivals.length} />
                  ) : null}
                  <div
                    class={css.feed}
                    id='soc-feed'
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
                      <PostEntry
                        post={post}
                        membersById={byId}
                        memberList={list}
                      />
                    ))}
                  </div>
                  <div
                    class={css.emptyNotice}
                    id='soc-empty'
                    hidden={filteredPosts.length > 0}
                  >
                    <Icon
                      name='tray'
                      size={26}
                    />
                    <p id='soc-empty-text'>
                      No notes match this view yet.
                    </p>
                    <a
                      href='/social'
                      class={css.emptyBtn}
                      id='soc-empty-reset'
                    >
                      Back to For You
                    </a>
                  </div>
                </>
              ) : null}

              {mode === 'saved' ? (
                <>
                  <div class={css.detailBar}>
                    <a
                      href='/social'
                      class={css.detailBack}
                    >
                      <Icon
                        name='arrow-left'
                        size={14}
                      />
                      <span>Feed</span>
                    </a>
                    <span>
                      Saved notes ({String(filteredPosts.length)})
                    </span>
                  </div>
                  <div
                    class={css.feed}
                    id='soc-feed'
                  >
                    {filteredPosts.map((post) => (
                      <PostEntry
                        post={post}
                        membersById={byId}
                        memberList={list}
                      />
                    ))}
                  </div>
                  <div
                    class={css.emptyNotice}
                    id='soc-empty'
                    hidden={filteredPosts.length > 0}
                  >
                    <Icon
                      name='tray'
                      size={26}
                    />
                    <p id='soc-empty-text'>
                      No bookmarked notes yet.
                    </p>
                    <a
                      href='/social'
                      class={css.emptyBtn}
                      id='soc-empty-reset'
                    >
                      Back to For You
                    </a>
                  </div>
                </>
              ) : null}

              {mode === 'post' ? (
                <>
                  <div class={css.detailBar}>
                    <a
                      href='/social'
                      class={css.detailBack}
                    >
                      <Icon
                        name='arrow-left'
                        size={14}
                      />
                      <span>Back to feed</span>
                    </a>
                    {posts[0] ? <span>Note thread</span> : null}
                  </div>
                  {posts[0] ? (
                    <div
                      class={css.feed}
                      id='soc-feed'
                    >
                      <PostEntry
                        post={posts[0]}
                        membersById={byId}
                        memberList={list}
                        defaultRepliesOpen
                      />
                    </div>
                  ) : (
                    <div class={css.emptyNotice}>
                      <Icon
                        name='tray'
                        size={26}
                      />
                      <p>That note could not be found.</p>
                      <a
                        href='/social'
                        class={css.emptyBtn}
                      >
                        Back to For You
                      </a>
                    </div>
                  )}
                </>
              ) : null}

              {mode === 'profile' ? (
                <>
                  <div class={css.detailBar}>
                    <a
                      href='/social'
                      class={css.detailBack}
                    >
                      <Icon
                        name='arrow-left'
                        size={14}
                      />
                      <span>Back to feed</span>
                    </a>
                    {profileMember ? (
                      <span>
                        {profileMember.name} ·{' '}
                        {String(filteredPosts.length)}{' '}
                        {filteredPosts.length === 1
                          ? 'note'
                          : 'notes'}
                      </span>
                    ) : null}
                  </div>
                  {profileMember ? (
                    <>
                      <ProfileHeader
                        member={profileMember}
                        isMe={
                          profileMember.id ===
                          api.SOCIAL_CURRENT_USER_ID
                        }
                      />
                      <div
                        class={css.feed}
                        id='soc-feed'
                      >
                        {filteredPosts.map((post) => (
                          <PostEntry
                            post={post}
                            membersById={byId}
                            memberList={list}
                          />
                        ))}
                      </div>
                      <div
                        class={css.emptyNotice}
                        id='soc-empty'
                        hidden={filteredPosts.length > 0}
                      >
                        <Icon
                          name='tray'
                          size={26}
                        />
                        <p>
                          {profileMember.name} has not posted any
                          notes yet.
                        </p>
                        <a
                          href='/social'
                          class={css.emptyBtn}
                        >
                          Back to For You
                        </a>
                      </div>
                    </>
                  ) : (
                    <div class={css.emptyNotice}>
                      <Icon
                        name='tray'
                        size={26}
                      />
                      <p>Member not found.</p>
                      <a
                        href='/social'
                        class={css.emptyBtn}
                      >
                        Back to For You
                      </a>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </Window>

        <ComposeDialog />
        <AltPopover />
        <Lightbox
          id='soc-lightbox'
          label='Image preview'
          openEvent='social:open-lightbox'
        />
      </div>
    </Shell>
  )
}
