import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
import { Avatar, Head, Icon } from '#ui'
import { getCurrentUser, getUserActivity } from '../../lib/auth.ts'
import { formatShortDate } from '../../lib/format.ts'
import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowHeader,
  WindowSidebar
} from '../Window/index.tsx'
import * as css from './style.css'

export const route = '/u/:id'

interface PublicUser {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  banner: string
  bio: string
  mood: string
  location: string
  tz: string
  joined: string
  website: string | null
  presence: string
}

type ProfileTab =
  | 'overview'
  | 'writing'
  | 'discussions'
  | 'wiki'
  | 'events'
  | 'listings'

const VALID_TABS = new Set<ProfileTab>([
  'overview',
  'writing',
  'discussions',
  'wiki',
  'events',
  'listings'
])

export default async function ProfileView() {
  const { params, request } = getContext()
  const id = idStr(params?.id ?? '')
  const rawTab =
    new URL(request.url).searchParams.get('tab') ?? 'overview'
  const tab: ProfileTab = VALID_TABS.has(rawTab as ProfileTab)
    ? (rawTab as ProfileTab)
    : 'overview'

  const db = await getSession()
  const userRec = id ? new RecordId('user', id) : null
  const [rawProfiles] = userRec
    ? await db
        .query<[Array<Record<string, unknown>>]>(surql`
          SELECT
            id, name, handle, role, avatar, banner, bio, mood,
            location, tz, joined_at, website, presence
          FROM ${userRec}
          LIMIT 1
        `)
        .collect()
    : [[]]

  const rawProfile = rawProfiles?.[0]
  const profile: PublicUser | null = rawProfile
    ? {
        id: idStr(rawProfile.id),
        name: String(rawProfile.name ?? ''),
        handle: String(rawProfile.handle ?? ''),
        role: String(rawProfile.role ?? ''),
        avatar: String(rawProfile.avatar ?? ''),
        banner: String(rawProfile.banner ?? ''),
        bio: String(rawProfile.bio ?? ''),
        mood: String(rawProfile.mood ?? ''),
        location: String(rawProfile.location ?? ''),
        tz: String(rawProfile.tz ?? ''),
        joined: formatShortDate(rawProfile.joined_at as string | Date | undefined),
        website: rawProfile.website ? String(rawProfile.website) : null,
        presence: String(rawProfile.presence ?? 'offline')
      }
    : null

  if (!profile) {
    return (
      <Shell>
        <Head>
          <title>Profile not found · dforum</title>
        </Head>
        <Window header={<WindowHeader title='Profile' />}>
          <div class={css.page}>
            <div
              class={css.inner}
              style='margin-top:28px'
            >
              <div class={css.noItems}>
                No user exists with the ID “{id}”.
              </div>
            </div>
          </div>
        </Window>
      </Shell>
    )
  }

  const profileRec = new RecordId('user', profile.id)
  const [
    currentUser,
    activity,
    [rawThreads, rawPosts, rawWikiPages, rawEvents, rawListings]
  ] = await Promise.all([
    getCurrentUser(),
    getUserActivity(profile.id),
    db
      .query<
        [
          Array<{
            id: RecordId
            num?: string
            title: string
            preview?: string
            kind?: string
          }>,
          Array<{
            id: RecordId
            slug: string
            title: string
            excerpt?: string
            category?: string
            read_min?: number
            published_at?: string | Date
            image?: string
          }>,
          Array<{
            id: RecordId
            title: string
            folder?: string
            updated_at?: string | Date
          }>,
          Array<{
            id: RecordId
            title: string
            format?: string
            starts_at?: string | Date
          }>,
          Array<{
            id: RecordId
            title: string
            mode?: string
            price_usd?: number
          }>
        ]
      >(surql`
        SELECT id, num, title, preview, kind
        FROM forum_thread
        WHERE author = ${profileRec}
        ORDER BY created_at DESC
        LIMIT 20;
        SELECT id, slug, title, excerpt, category, read_min, published_at, image
        FROM blog_post
        WHERE author = ${profileRec}
        ORDER BY published_at DESC
        LIMIT 20;
        SELECT id, title, folder, updated_at
        FROM wiki_page
        WHERE author = ${profileRec}
        ORDER BY updated_at DESC
        LIMIT 20;
        SELECT id, title, format, starts_at
        FROM event
        WHERE host = ${profileRec}
        ORDER BY starts_at DESC
        LIMIT 20;
        SELECT id, title, mode, price_usd
        FROM marketplace_listing
        WHERE seller = ${profileRec}
        ORDER BY posted_at DESC
        LIMIT 20;
      `)
      .collect()
  ])

  const threads = (rawThreads ?? []).map((t) => ({
    id: idStr(t.id),
    num: t.num ?? '',
    title: t.title,
    preview: t.preview ?? '',
    kind: t.kind ?? 'discussion'
  }))
  const posts = (rawPosts ?? []).map((p) => ({
    id: idStr(p.id),
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? '',
    category: p.category ?? 'Engineering',
    read_min: Number(p.read_min ?? 1),
    date_label: formatShortDate(p.published_at),
    cover: p.image ?? ''
  }))
  const wikiPages = (rawWikiPages ?? []).map((w) => ({
    id: idStr(w.id),
    title: w.title,
    folder: w.folder ?? 'Start Here',
    updated_at: w.updated_at
      ? new Date(String(w.updated_at)).toISOString().slice(0, 10)
      : ''
  }))
  const events = (rawEvents ?? []).map((e) => ({
    id: idStr(e.id),
    title: e.title,
    format: e.format ?? 'virtual',
    start_iso: e.starts_at
      ? new Date(String(e.starts_at)).toISOString()
      : ''
  }))
  const listings = (rawListings ?? []).map((l) => ({
    id: idStr(l.id),
    title: l.title,
    mode: l.mode ?? 'sale',
    price_usd: Number(l.price_usd ?? 0)
  }))

  const isOwnProfile = currentUser?.id === profile.id
  const featuredPost = posts?.[0]
  const totalConversations =
    activity.forumThreads + activity.forumReplies
  const totalKnowledge = activity.blogPosts + activity.wikiPages
  const totalAll = Math.max(
    1,
    totalConversations +
      totalKnowledge +
      activity.eventsHosted +
      activity.marketplaceListings
  )
  const focusTags = [
    ...new Set([
      ...(posts ?? []).map((p) => p.category),
      ...(threads ?? []).map((t) => t.kind),
      ...(wikiPages ?? []).map((w) => w.folder)
    ])
  ].slice(0, 8)
  const timelineItems: Array<{
    href: string
    icon: string
    title: string
    meta: string
  }> = [
    ...(posts?.slice(0, 2) ?? []).map((p) => ({
      href: `/blog/${p.slug}`,
      icon: 'article',
      title: p.title,
      meta: `Published in ${p.category} · ${p.date_label}`
    })),
    ...(threads?.slice(0, 2) ?? []).map((t) => ({
      href: `/forum/thread/${t.id}`,
      icon: 'chat-teardrop-text',
      title: t.title,
      meta: `Started ${t.kind} · ${t.num}`
    })),
    ...(wikiPages?.slice(0, 2) ?? []).map((w) => ({
      href: `/wiki/${w.id}`,
      icon: 'book-open',
      title: w.title,
      meta: `Wiki · ${w.folder}`
    })),
    ...(events?.slice(0, 1) ?? []).map((e) => ({
      href: `/events/${e.id}`,
      icon: 'calendar-check',
      title: e.title,
      meta: `Hosted ${e.format} event`
    }))
  ].slice(0, 6)
  const baseHref = `/u/${encodeURIComponent(profile.id)}`

  const navItems: ReadonlyArray<{
    id: ProfileTab
    label: string
    icon: string
    count?: number
  }> = [
    { id: 'overview', label: 'Overview', icon: 'sparkle' },
    {
      id: 'writing',
      label: 'Writing',
      icon: 'article',
      count: activity.blogPosts
    },
    {
      id: 'discussions',
      label: 'Discussions',
      icon: 'chat-teardrop-text',
      count: activity.forumThreads
    },
    {
      id: 'wiki',
      label: 'Wiki',
      icon: 'book-open',
      count: activity.wikiPages
    },
    {
      id: 'events',
      label: 'Events',
      icon: 'calendar-check',
      count: activity.eventsHosted
    },
    {
      id: 'listings',
      label: 'Listings',
      icon: 'tag',
      count: activity.marketplaceListings
    }
  ]

  return (
    <Shell>
      <Head>
        <title>{profile.name} · dforum</title>
      </Head>
      <Window
        sidebar={
          <WindowSidebar
            label='Profile sections'
            title={profile.name}
            footer={
              <div class={css.sideFoot}>
                <span>Member since {profile.joined}</span>
                {profile.location ? (
                  <span>{profile.location}</span>
                ) : null}
              </div>
            }
          >
            <div class={css.sideBody}>
              <div class={css.sideIdentity}>
                <Avatar
                  src={profile.avatar}
                  alt={profile.name}
                  size={36}
                  class={css.sideAvatar}
                />
                <div class={css.sideIdCopy}>
                  <strong>{profile.name}</strong>
                  <span>{profile.handle}</span>
                </div>
              </div>

              <nav
                class={css.sideNav}
                aria-label='Profile navigation'
              >
                {navItems.map((item) => (
                  <a
                    href={
                      item.id === 'overview'
                        ? baseHref
                        : `${baseHref}?tab=${item.id}`
                    }
                    class={css.sideNavLink}
                    aria-current={
                      tab === item.id ? 'page' : undefined
                    }
                  >
                    <span class={css.sideNavLeft}>
                      <Icon
                        name={item.icon}
                        size={15}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined ? (
                      <span class={css.sideNavCount}>
                        {item.count}
                      </span>
                    ) : null}
                  </a>
                ))}
              </nav>
            </div>
          </WindowSidebar>
        }
        header={
          <WindowHeader
            title={
              navItems.find((n) => n.id === tab)?.label ??
              profile.name
            }
            actions={
              isOwnProfile ? (
                <a
                  href='/account'
                  class={css.actionPrimary}
                >
                  <Icon
                    name='pencil-simple'
                    size={13}
                  />
                  <span>Edit profile</span>
                </a>
              ) : null
            }
          />
        }
      >
        <div class={css.page}>
          {tab === 'overview' ? (
            <>
              <div class={css.bannerWrap}>
                <div
                  class={css.banner}
                  style={
                    profile.banner
                      ? `background-image:url(${profile.banner})`
                      : undefined
                  }
                />
              </div>

              <div class={css.inner}>
                <section class={css.heroCard}>
                  <div class={css.heroTop}>
                    <div class={css.heroIdentity}>
                      <div class={css.avatarRing}>
                        <Avatar
                          src={profile.avatar}
                          alt={profile.name}
                          size={90}
                          class={css.portrait}
                        />
                        <span
                          class={css.presenceBadge}
                          title={profile.presence}
                          aria-label={profile.presence}
                        />
                      </div>

                      <div class={css.idCopy}>
                        <h1>{profile.name}</h1>
                        <div class={css.badges}>
                          <span class={css.handle}>
                            {profile.handle}
                          </span>
                          <span class={css.roleBadge}>
                            <Icon
                              name='sparkle'
                              size={11}
                            />
                            {profile.role}
                          </span>
                          <span class={css.presencePill}>
                            {profile.presence}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {profile.bio ? (
                    <p class={css.bio}>{profile.bio}</p>
                  ) : null}

                  {profile.mood ? (
                    <p class={css.moodQuote}>
                      <Icon
                        name='chat-circle-text'
                        size={14}
                      />
                      <span>{profile.mood}</span>
                    </p>
                  ) : null}

                  <div class={css.metaBar}>
                    {profile.location ? (
                      <span class={css.metaItem}>
                        <Icon
                          name='map-pin'
                          size={14}
                        />
                        <span>{profile.location}</span>
                      </span>
                    ) : null}
                    <span class={css.metaItem}>
                      <Icon
                        name='calendar'
                        size={14}
                      />
                      <span>Member since {profile.joined}</span>
                    </span>
                    {profile.website ? (
                      <a
                        href={profile.website}
                        target='_blank'
                        rel='noopener noreferrer'
                        class={css.metaItem}
                      >
                        <Icon
                          name='link'
                          size={14}
                        />
                        <span>{profile.website}</span>
                      </a>
                    ) : null}
                  </div>
                </section>

                <section class={css.bento}>
                  {featuredPost ? (
                    <a
                      href={`/blog/${featuredPost.slug}`}
                      class={css.spotlight}
                    >
                      {featuredPost.cover ? (
                        <img
                          src={featuredPost.cover}
                          alt={featuredPost.title}
                          class={css.spotlightImg}
                        />
                      ) : null}
                      <div class={css.spotlightBody}>
                        <span class={css.spotlightKicker}>
                          <Icon
                            name='sparkle'
                            size={12}
                          />
                          <span>
                            Featured writing · {featuredPost.category}
                          </span>
                        </span>
                        <strong>{featuredPost.title}</strong>
                        <p>{featuredPost.excerpt}</p>
                      </div>
                    </a>
                  ) : (
                    <div class={css.impactCard}>
                      <div class={css.iconTile}>
                        <Icon
                          name='sparkle'
                          size={18}
                        />
                      </div>
                      <div class={css.impactCopy}>
                        <strong>{profile.name}’s space</strong>
                        <span>
                          {profile.bio ||
                            `${profile.role} contributing across dforum.`}
                        </span>
                      </div>
                    </div>
                  )}

                  <div class={css.impactStack}>
                    <a
                      href={`${baseHref}?tab=discussions`}
                      class={css.impactCard}
                    >
                      <div class={css.iconTile}>
                        <Icon
                          name='chat-teardrop-text'
                          size={17}
                        />
                      </div>
                      <div class={css.impactCopy}>
                        <strong>Community voice</strong>
                        <span>
                          {totalConversations > 0
                            ? `${activity.forumThreads} discussions and ${activity.forumReplies} replies.`
                            : 'Getting started in forum discussions.'}
                        </span>
                      </div>
                    </a>

                    <a
                      href={`${baseHref}?tab=writing`}
                      class={css.impactCard}
                    >
                      <div class={css.iconTile}>
                        <Icon
                          name='book-open'
                          size={17}
                        />
                      </div>
                      <div class={css.impactCopy}>
                        <strong>Knowledge builder</strong>
                        <span>
                          {totalKnowledge > 0
                            ? `${activity.blogPosts} articles and ${activity.wikiPages} wiki pages.`
                            : 'No articles or wiki pages yet.'}
                        </span>
                      </div>
                    </a>

                    <a
                      href={`${baseHref}?tab=events`}
                      class={css.impactCard}
                    >
                      <div class={css.iconTile}>
                        <Icon
                          name='calendar-check'
                          size={17}
                        />
                      </div>
                      <div class={css.impactCopy}>
                        <strong>Gatherings & drops</strong>
                        <span>
                          {activity.eventsHosted > 0 ||
                          activity.marketplaceListings > 0
                            ? `${activity.eventsHosted} events and ${activity.marketplaceListings} listings.`
                            : 'Ready to host their first event.'}
                        </span>
                      </div>
                    </a>
                  </div>
                </section>

                <section class={css.overviewSplit}>
                  <div class={css.section}>
                    <div class={css.sectionHead}>
                      <div class={css.sectionTitle}>
                        <span class={css.sectionIcon}>
                          <Icon
                            name='clock-counter-clockwise'
                            size={13}
                          />
                        </span>
                        <h2>Recent flow</h2>
                      </div>
                    </div>
                    {timelineItems.length > 0 ? (
                      <div class={css.timeline}>
                        {timelineItems.map((item) => (
                          <a
                            href={item.href}
                            class={css.timelineItem}
                          >
                            <span class={css.timelineNode}>
                              <Icon
                                name={item.icon}
                                size={11}
                              />
                            </span>
                            <strong>{item.title}</strong>
                            <span>{item.meta}</span>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div class={css.noItems}>
                        No recent activity yet.
                      </div>
                    )}
                  </div>

                  <div class={css.focusBox}>
                    <div class={css.sectionTitle}>
                      <span class={css.sectionIcon}>
                        <Icon
                          name='compass'
                          size={13}
                        />
                      </span>
                      <h2>Focus areas</h2>
                    </div>

                    {focusTags.length > 0 ? (
                      <div class={css.focusCloud}>
                        {focusTags.map((tag) => (
                          <span class={css.focusPill}>{tag}</span>
                        ))}
                      </div>
                    ) : (
                      <span class={css.sectionCount}>
                        No topics yet.
                      </span>
                    )}

                    <div class={css.focusBar}>
                      <div class={css.barRow}>
                        <div class={css.barLabel}>
                          <span>Conversations</span>
                          <strong>
                            {Math.round(
                              (totalConversations / totalAll) * 100
                            )}
                            %
                          </strong>
                        </div>
                        <div class={css.barTrack}>
                          <div
                            class={css.barFill}
                            style={`width:${Math.round((totalConversations / totalAll) * 100)}%`}
                          />
                        </div>
                      </div>

                      <div class={css.barRow}>
                        <div class={css.barLabel}>
                          <span>Knowledge</span>
                          <strong>
                            {Math.round(
                              (totalKnowledge / totalAll) * 100
                            )}
                            %
                          </strong>
                        </div>
                        <div class={css.barTrack}>
                          <div
                            class={css.barFill}
                            style={`width:${Math.round((totalKnowledge / totalAll) * 100)}%`}
                          />
                        </div>
                      </div>

                      <div class={css.barRow}>
                        <div class={css.barLabel}>
                          <span>Events & drops</span>
                          <strong>
                            {Math.round(
                              ((activity.eventsHosted +
                                activity.marketplaceListings) /
                                totalAll) *
                                100
                            )}
                            %
                          </strong>
                        </div>
                        <div class={css.barTrack}>
                          <div
                            class={css.barFill}
                            style={`width:${Math.round(
                              ((activity.eventsHosted +
                                activity.marketplaceListings) /
                                totalAll) *
                                100
                            )}%`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </>
          ) : (
            <div
              class={css.inner}
              style='margin-top:24px'
            >
              {tab === 'writing' && posts && posts.length > 0 ? (
                <div class={css.mediaGrid}>
                  {posts.map((p) => (
                    <a
                      href={`/blog/${p.slug}`}
                      class={css.cardLink}
                    >
                      <div class={css.cardTop}>
                        <span class={css.tag}>{p.category}</span>
                        <span class={css.sectionCount}>
                          {p.date_label} · {p.read_min}m
                        </span>
                      </div>
                      <strong>{p.title}</strong>
                      <p>{p.excerpt}</p>
                    </a>
                  ))}
                </div>
              ) : null}
              {tab === 'writing' && (!posts || posts.length === 0) ? (
                <div class={css.noItems}>
                  No articles published yet.
                </div>
              ) : null}

              {tab === 'discussions' &&
              threads &&
              threads.length > 0 ? (
                <div class={css.mediaGrid}>
                  {threads.map((t) => (
                    <a
                      href={`/forum/thread/${t.id}`}
                      class={css.cardLink}
                    >
                      <div class={css.cardTop}>
                        <span class={css.tag}>{t.kind}</span>
                        <span class={css.sectionCount}>{t.num}</span>
                      </div>
                      <strong>{t.title}</strong>
                      {t.preview ? <p>{t.preview}</p> : null}
                    </a>
                  ))}
                </div>
              ) : null}
              {tab === 'discussions' &&
              (!threads || threads.length === 0) ? (
                <div class={css.noItems}>
                  No forum discussions yet.
                </div>
              ) : null}

              {tab === 'wiki' && wikiPages && wikiPages.length > 0 ? (
                <div class={css.mediaGrid}>
                  {wikiPages.map((w) => (
                    <a
                      href={`/wiki/${w.id}`}
                      class={css.cardLink}
                    >
                      <div class={css.cardTop}>
                        <span class={css.tag}>{w.folder}</span>
                        <span class={css.sectionCount}>
                          {w.updated_at}
                        </span>
                      </div>
                      <strong>{w.title}</strong>
                    </a>
                  ))}
                </div>
              ) : null}
              {tab === 'wiki' &&
              (!wikiPages || wikiPages.length === 0) ? (
                <div class={css.noItems}>No wiki pages yet.</div>
              ) : null}

              {tab === 'events' && events && events.length > 0 ? (
                <div class={css.mediaGrid}>
                  {events.map((e) => (
                    <a
                      href={`/events/${e.id}`}
                      class={css.cardLink}
                    >
                      <div class={css.cardTop}>
                        <span class={css.tag}>{e.format}</span>
                      </div>
                      <strong>{e.title}</strong>
                    </a>
                  ))}
                </div>
              ) : null}
              {tab === 'events' &&
              (!events || events.length === 0) ? (
                <div class={css.noItems}>No hosted events yet.</div>
              ) : null}

              {tab === 'listings' &&
              listings &&
              listings.length > 0 ? (
                <div class={css.mediaGrid}>
                  {listings.map((l) => (
                    <a
                      href={`/marketplace/${l.id}`}
                      class={css.cardLink}
                    >
                      <div class={css.cardTop}>
                        <span class={css.tag}>{l.mode}</span>
                        {l.price_usd > 0 ? (
                          <span class={css.sectionCount}>
                            ${l.price_usd}
                          </span>
                        ) : null}
                      </div>
                      <strong>{l.title}</strong>
                    </a>
                  ))}
                </div>
              ) : null}
              {tab === 'listings' &&
              (!listings || listings.length === 0) ? (
                <div class={css.noItems}>
                  No marketplace listings yet.
                </div>
              ) : null}
            </div>
          )}
        </div>
      </Window>
    </Shell>
  )
}
