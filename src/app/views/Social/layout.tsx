import { getContext } from '#context'
import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { Aside, AsideTitle } from './Aside/index.tsx'
import * as browser from './browser.ts'
import {
  MEMBERS,
  MEMBER_LIST,
  TRENDING_TOPICS
} from './data.ts'
import { Overlays } from './Overlays/index.tsx'
import { extractInlineTags } from './shared.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { SocialMember, SocialPost } from './data.ts'
import type { SocialQueryState, SocialTab } from './query.ts'

export type SocialRouteKind = 'feed' | 'saved' | 'post' | 'profile'

export function filterSocialPosts(
  posts: SocialPost[],
  query: SocialQueryState
): SocialPost[] {
  const needle = query.q.trim().toLowerCase()
  return posts.filter((post) => {
    const author = MEMBERS[post.authorId]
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

export function hasSocialFilter(query: SocialQueryState): boolean {
  return Boolean(query.topic || query.q.trim())
}

export function SocialLayout({
  activeTab,
  query,
  activeProfile = null,
  routeKind = 'feed',
  children
}: {
  activeTab: SocialTab
  query: SocialQueryState
  activeProfile?: SocialMember | null
  routeKind?: SocialRouteKind
  children: unknown
}) {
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
  const cookieHeader = getContext().request.headers.get('cookie') ?? ''
  const cookies = cookieHeader ? new Bun.CookieMap(cookieHeader) : null
  const density: 'comfortable' | 'compact' =
    cookies?.get('social_density') === 'compact' ? 'compact' : 'comfortable'
  const arrivalsShown = cookies?.get('social_arrivals') === '1'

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
        data-profile-id={activeProfile?.id ?? ''}
        data-route-mode='true'
        data-route-kind={routeKind}
        data-members={JSON.stringify(memberPayload)}
        data-topics={JSON.stringify(topicsPayload)}
        onload={browser.setupSocial}
      >
        <Window
          header={<Topbar activeTab={activeTab} density={density} />}
          context={
            <WindowContext
              label='Discover panel'
              head={<AsideTitle activeProfile={activeProfile} />}
              flush
            >
              <Aside query={query} activeProfile={activeProfile} />
            </WindowContext>
          }
        >
          <div class={css.streamWrap}>
            <div class={css.column}>{children}</div>
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
