import * as css from './style.css'
import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as windowBrowser from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import {
  ARRIVAL_POSTS,
  COMPOSER_PHOTO_PRESETS,
  CURRENT_USER_ID,
  MEMBERS,
  MEMBER_LIST,
  ONLINE_MEMBER_IDS,
  SOCIAL_POSTS,
  SUGGESTED_FOLLOW_IDS,
  TRENDING_TOPICS
} from './data.ts'

import type { SocialMember, SocialPost } from './data.ts'

export const route = '/social'

const MAX_POST_LENGTH = 280
const RING_RADIUS = 8.5
const RING_CIRCUMFERENCE = Number(
  (2 * Math.PI * RING_RADIUS).toFixed(2)
)
const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g

function findMemberByHandle(handle: string): SocialMember | undefined {
  const lower = handle.toLowerCase()
  return MEMBER_LIST.find((m) => m.handle.toLowerCase() === lower)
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

function renderRichText(text: string): unknown[] {
  const parts = text.split(TOKEN_SPLIT_RE)
  return parts.map((part) => {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1).toLowerCase()
      return (
        <button
          type='button'
          class={css.inlineToken}
          data-filter-tag={tag}
        >
          {part}
        </button>
      )
    }
    if (part.startsWith('@') && part.length > 1) {
      const member = findMemberByHandle(part)
      if (member) {
        return (
          <button
            type='button'
            class={`${css.inlineToken} ${css.inlineMention}`}
            data-open-profile={member.id}
          >
            {part}
          </button>
        )
      }
    }
    return part
  })
}

function MemberAvatar({
  member,
  size = 'md',
  showOnline = false
}: {
  member: SocialMember
  size?: 'xs' | 'sm' | 'md' | 'lg'
  showOnline?: boolean
}) {
  const sizeClass =
    size === 'xs'
      ? css.avatarXs
      : size === 'sm'
        ? css.avatarSm
        : size === 'md'
          ? css.avatarMd
          : ''
  const classes = [css.avatar, sizeClass, member.illustrated ? css.illus : '']
    .filter(Boolean)
    .join(' ')

  return (
    <span class={css.avWrap}>
      <img
        src={member.avatar}
        alt={member.name}
        class={classes}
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

function PostMedia({
  post,
  authorName
}: {
  post: SocialPost
  authorName: string
}) {
  const { photos } = post
  if (!photos || photos.length === 0) {
    return null
  }

  const layoutClass =
    photos.length >= 3
      ? `${css.media} ${css.mediaMosaic}`
      : photos.length === 2
        ? `${css.media} ${css.mediaDuo}`
        : `${css.media} ${css.mediaSingle}`

  return (
    <div
      class={layoutClass}
      data-post-media={post.id}
    >
      {photos.map((photo, index) => (
        <div class={css.photoFrame}>
          <button
            type='button'
            class={css.photoBtn}
            data-lightbox-open=''
            data-post-id={post.id}
            data-photo-index={String(index)}
            data-src={photo.src}
            data-caption={photo.caption}
            data-alt={photo.alt}
            data-meta={photo.meta ?? ''}
            data-author={authorName}
            aria-label={`View photo: ${photo.caption}`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading='lazy'
            />
          </button>
          {photo.alt ? (
            <button
              type='button'
              class={css.altBadge}
              data-alt-open=''
              data-alt-text={photo.alt}
              aria-label='Read image description'
              title='Image description'
            >
              ALT
            </button>
          ) : null}
          {photos.length === 1 && photo.meta ? (
            <span class={css.photoMeta}>{photo.meta}</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function PostSwatches({ post }: { post: SocialPost }) {
  if (!post.swatches || post.swatches.length === 0) {
    return null
  }

  return (
    <div
      class={css.swatches}
      role='group'
      aria-label='Preview live studio themes'
    >
      {post.swatches.map((swatch) => (
        <button
          type='button'
          class={css.swatch}
          data-theme-switch={swatch.id}
          title={`Switch workspace to ${swatch.name}`}
          style={`--sw-bg:${swatch.bg};--sw-surface:${swatch.surface};--sw-accent:${swatch.accent};--sw-ink:${swatch.ink}`}
        >
          <span class={css.swatchChip}>
            <span class={css.swatchBar} />
            <span class={css.swatchDot} />
          </span>
          <span class={css.swatchFoot}>
            <span class={css.swatchName}>{swatch.name}</span>
            <Icon
              name='arrow-up-right'
              size={10}
              class={css.swatchArrow}
            />
          </span>
        </button>
      ))}
    </div>
  )
}

function PostCode({ post }: { post: SocialPost }) {
  if (!post.code) {
    return null
  }

  return (
    <div class={css.code}>
      <div class={css.codeBar}>
        <span class={css.codeFile}>
          <Icon
            name='code'
            size={13}
          />
          <span>{post.code.filename}</span>
        </span>
        <button
          type='button'
          class={css.codeCopy}
          data-copy-code=''
        >
          <Icon
            name='copy'
            size={13}
          />
          <span data-copy-label=''>Copy</span>
        </button>
      </div>
      <pre class={css.codePre}>
        <code>{post.code.code}</code>
      </pre>
    </div>
  )
}

function PostPoll({ post }: { post: SocialPost }) {
  if (!post.poll) {
    return null
  }

  const totalVotes = post.poll.options.reduce(
    (sum, option) => sum + option.votes,
    0
  )

  return (
    <div
      class={css.poll}
      data-poll={post.id}
      data-has-vote='false'
    >
      <div class={css.pollHead}>
        <span class={css.pollQ}>{post.poll.question}</span>
        <span class={css.pollMeta}>
          <span data-poll-total=''>{String(totalVotes)}</span> votes ·{' '}
          {post.poll.closesIn}
        </span>
      </div>
      <div class={css.pollOptions}>
        {post.poll.options.map((option) => {
          const pct =
            totalVotes > 0
              ? Math.round((option.votes / totalVotes) * 100)
              : 0

          return (
            <button
              type='button'
              class={css.pollOpt}
              data-poll-opt={option.id}
              data-base-votes={String(option.votes)}
              style={`--poll-pct:${pct}%`}
            >
              <span
                class={css.pollFill}
                aria-hidden='true'
              />
              <span class={css.pollLabel}>{option.label}</span>
              <span
                class={css.pollPct}
                data-poll-pct=''
              >
                {pct}%
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PostQuote({ post }: { post: SocialPost }) {
  if (!post.quote) {
    return null
  }

  const quotedAuthor = MEMBERS[post.quote.authorId]
  if (!quotedAuthor) {
    return null
  }

  return (
    <blockquote class={css.quote}>
      <div class={css.quoteHead}>
        <button
          type='button'
          class={css.quoteAuthor}
          data-open-profile={quotedAuthor.id}
        >
          <MemberAvatar
            member={quotedAuthor}
            size='xs'
          />
          <strong class={css.quoteName}>{quotedAuthor.name}</strong>
          <span class={css.quoteHandle}>{quotedAuthor.handle}</span>
        </button>
        <span class={css.dot}>·</span>
        <span class={css.quoteTime}>{post.quote.time}</span>
      </div>
      <p class={css.quoteText}>{renderRichText(post.quote.text)}</p>
    </blockquote>
  )
}

function PostLink({ post }: { post: SocialPost }) {
  if (!post.link) {
    return null
  }

  return (
    <a
      href={post.link.href}
      class={css.linkCard}
    >
      <div class={css.linkThumb}>
        <img
          src={post.link.image}
          alt={post.link.title}
          loading='lazy'
        />
      </div>
      <div class={css.linkBody}>
        <span class={css.linkDomain}>
          {post.link.domain}
          <Icon
            name='arrow-up-right'
            size={12}
          />
        </span>
        <strong class={css.linkTitle}>{post.link.title}</strong>
        <p class={css.linkExcerpt}>{post.link.excerpt}</p>
        <span class={css.linkMeta}>{post.link.meta}</span>
      </div>
    </a>
  )
}

function PostActions({
  post,
  author
}: {
  post: SocialPost
  author: SocialMember
}) {
  return (
    <footer class={css.actions}>
      <button
        type='button'
        class={css.act}
        data-action='reply-toggle'
        aria-expanded='false'
        aria-label={`Replies (${post.replies.length})`}
      >
        <Icon
          name='chat-circle'
          size={16}
        />
        <span data-count='reply'>{String(post.replies.length)}</span>
      </button>

      <div class={css.repostWrap}>
        <button
          type='button'
          class={post.defaultReposted ? `${css.act} ${css.reposted}` : css.act}
          data-action='repost-menu'
          aria-expanded='false'
          aria-haspopup='menu'
          aria-label='Repost or quote'
        >
          <Icon
            name='repeat'
            size={16}
          />
          <span data-count='repost'>{String(post.reposts)}</span>
        </button>

        <div
          class={css.menu}
          role='menu'
          data-repost-popover=''
          hidden
        >
          <button
            type='button'
            role='menuitem'
            class={css.menuItem}
            data-action='repost-toggle'
          >
            <Icon
              name='repeat'
              size={14}
            />
            <span data-repost-label=''>
              {post.defaultReposted ? 'Undo repost' : 'Repost'}
            </span>
          </button>
          <button
            type='button'
            role='menuitem'
            class={css.menuItem}
            data-action='quote-open'
            data-quote-author={author.id}
            data-quote-time={post.time}
            data-quote-text={post.text}
          >
            <Icon
              name='quotes'
              size={14}
            />
            <span>Quote post</span>
          </button>
        </div>
      </div>

      <button
        type='button'
        class={post.defaultLiked ? `${css.act} ${css.liked}` : css.act}
        data-action='like'
        aria-pressed={post.defaultLiked ? 'true' : 'false'}
        aria-label='Like'
      >
        <Icon
          name='heart'
          size={16}
        />
        <span data-count='like'>{String(post.likes)}</span>
      </button>

      <button
        type='button'
        class={post.defaultSaved ? `${css.act} ${css.saved}` : css.act}
        data-action='save'
        aria-pressed={post.defaultSaved ? 'true' : 'false'}
        aria-label='Bookmark post'
      >
        <Icon
          name='bookmark-simple'
          size={16}
        />
      </button>

      <button
        type='button'
        class={`${css.act} ${css.actShare}`}
        data-action='share'
        aria-label='Copy link to post'
      >
        <Icon
          name='share-network'
          size={16}
        />
      </button>
    </footer>
  )
}

function PostEntry({
  post,
  isArrival = false
}: {
  post: SocialPost
  isArrival?: boolean
}) {
  const author = MEMBERS[post.authorId]
  if (!author) {
    return null
  }

  const tags = extractInlineTags(post)
  const hasMedia = Boolean(post.photos && post.photos.length > 0)
  const hasThread = Boolean(post.threadNotes && post.threadNotes.length > 0)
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

  return (
    <article
      class={css.post}
      data-post-id={post.id}
      data-author-id={post.authorId}
      data-tags={tags.join(',')}
      data-has-media={hasMedia ? 'true' : 'false'}
      data-following={author.following ? 'true' : 'false'}
      data-saved={post.defaultSaved ? 'true' : 'false'}
      data-liked={post.defaultLiked ? 'true' : 'false'}
      data-reposted={post.defaultReposted ? 'true' : 'false'}
      data-arrival={isArrival ? 'true' : 'false'}
      data-search={searchText}
      hidden={isArrival}
    >
      {post.pinned ? (
        <div class={css.eyebrow}>
          <Icon
            name='push-pin-simple'
            size={12}
          />
          <span>Pinned note</span>
        </div>
      ) : null}

      {post.repostedBy ? (
        <div class={css.eyebrow}>
          <Icon
            name='repeat'
            size={12}
          />
          <span>Reposted by {post.repostedBy}</span>
        </div>
      ) : null}

      <div class={css.postRow}>
        <div class={css.spine}>
          <button
            type='button'
            class={css.authorAv}
            data-open-profile={post.authorId}
            aria-label={`View ${author.name}'s profile`}
          >
            <MemberAvatar
              member={author}
              size='md'
              showOnline
            />
          </button>
          {hasThread ? (
            <span
              class={css.spineLine}
              aria-hidden='true'
            />
          ) : null}
        </div>

        <div class={css.postMain}>
          <header class={css.postHead}>
            <button
              type='button'
              class={css.authorName}
              data-open-profile={post.authorId}
            >
              {author.name}
            </button>
            <span class={css.handle}>{author.handle}</span>
            <span class={css.dot}>·</span>
            <span class={css.time}>{post.time}</span>
          </header>

          <p class={css.postText}>{renderRichText(post.text)}</p>

          <PostMedia
            post={post}
            authorName={author.name}
          />
          <PostSwatches post={post} />
          <PostCode post={post} />
          <PostPoll post={post} />
          <PostQuote post={post} />
          <PostLink post={post} />

          {!hasThread ? (
            <PostActions
              post={post}
              author={author}
            />
          ) : null}
        </div>
      </div>

      {hasThread && post.threadNotes ? (
        <div class={css.threadParts}>
          {post.threadNotes.map((note, idx) => {
            const isLast = idx === post.threadNotes!.length - 1
            return (
              <div
                class={`${css.postRow} ${css.threadPart}`}
                data-thread-note={note.id}
              >
                <div class={css.spine}>
                  <button
                    type='button'
                    class={css.authorAv}
                    data-open-profile={post.authorId}
                    aria-label={`View ${author.name}'s profile`}
                  >
                    <MemberAvatar
                      member={author}
                      size='sm'
                    />
                  </button>
                  {!isLast ? (
                    <span
                      class={css.spineLine}
                      aria-hidden='true'
                    />
                  ) : null}
                </div>
                <div class={css.postMain}>
                  <header class={css.postHead}>
                    <button
                      type='button'
                      class={css.authorName}
                      data-open-profile={post.authorId}
                    >
                      {author.name}
                    </button>
                    <span class={css.threadIndex}>
                      {String(idx + 2)}/{String(post.threadNotes!.length + 1)}
                    </span>
                    <span class={css.dot}>·</span>
                    <span class={css.time}>{note.time}</span>
                  </header>
                  <p class={css.postText}>{renderRichText(note.text)}</p>
                  {isLast ? (
                    <PostActions
                      post={post}
                      author={author}
                    />
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      <section
        class={css.replies}
        data-replies-drawer=''
        hidden
      >
        <div
          class={css.replyList}
          data-reply-list=''
        >
          {post.replies.map((reply) => {
            const replyAuthor = MEMBERS[reply.authorId]
            if (!replyAuthor) {
              return null
            }

            return (
              <div
                class={css.reply}
                data-reply-id={reply.id}
              >
                <div class={css.replySpine}>
                  <button
                    type='button'
                    class={css.authorAv}
                    data-open-profile={reply.authorId}
                    aria-label={`View ${replyAuthor.name}'s profile`}
                  >
                    <MemberAvatar
                      member={replyAuthor}
                      size='sm'
                    />
                  </button>
                  <span
                    class={css.spineLine}
                    aria-hidden='true'
                  />
                </div>
                <div class={css.replyBody}>
                  <div class={css.replyHead}>
                    <button
                      type='button'
                      class={css.authorName}
                      data-open-profile={reply.authorId}
                    >
                      {replyAuthor.name}
                    </button>
                    <span class={css.handle}>{replyAuthor.handle}</span>
                    <span class={css.dot}>·</span>
                    <span class={css.time}>{reply.time}</span>
                  </div>
                  <p class={css.replyText}>
                    {renderRichText(reply.text)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <form
          class={css.replyForm}
          data-reply-form=''
        >
          <MemberAvatar
            member={MEMBERS[CURRENT_USER_ID]}
            size='sm'
          />
          <input
            type='text'
            class={css.replyInput}
            placeholder={`Reply to ${author.handle}…`}
            aria-label={`Reply to ${author.name}`}
            maxlength={240}
          />
          <button
            type='submit'
            class={css.replySubmit}
          >
            Reply
          </button>
        </form>
      </section>
    </article>
  )
}

function MediaGridTile({
  post,
  photo,
  authorName
}: {
  post: SocialPost
  photo: NonNullable<SocialPost['photos']>[number]
  authorName: string
}) {
  return (
    <button
      type='button'
      class={css.gridTile}
      data-lightbox-open=''
      data-post-id={post.id}
      data-photo-index='0'
      data-src={photo.src}
      data-caption={photo.caption}
      data-alt={photo.alt}
      data-meta={photo.meta ?? ''}
      data-author={authorName}
      aria-label={`${authorName}: ${photo.caption}`}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        loading='lazy'
      />
      <span class={css.gridOverlay}>
        <strong>{authorName}</strong>
        {photo.meta ? <span>{photo.meta}</span> : null}
      </span>
    </button>
  )
}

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
    >
      <Window
        topbar={
          <div class={css.topbar}>
            <div class={css.topbarLeft}>
              <h1 class={css.title}>Social</h1>
              <span class={css.liveMeta}>
                <span
                  class={css.liveDot}
                  aria-hidden='true'
                />
                <span>{String(ONLINE_MEMBER_IDS.length)} online</span>
              </span>
            </div>

            <div
              class={css.tabs}
              role='tablist'
              aria-label='Feeds'
              data-soc-tabs=''
            >
              <span
                class={css.tabGlider}
                data-soc-glider=''
                aria-hidden='true'
              />
              <button
                type='button'
                role='tab'
                class={`${css.tab} ${css.active}`}
                aria-selected='true'
                data-tab='for-you'
                onclick={browser.selectTab}
              >
                For You
              </button>
              <button
                type='button'
                role='tab'
                class={css.tab}
                aria-selected='false'
                data-tab='following'
                onclick={browser.selectTab}
              >
                Following
              </button>
              <button
                type='button'
                role='tab'
                class={css.tab}
                aria-selected='false'
                data-tab='media'
                onclick={browser.selectTab}
              >
                Media
              </button>
              <button
                type='button'
                role='tab'
                class={css.tab}
                aria-selected='false'
                data-tab='saved'
                onclick={browser.selectTab}
              >
                Saved
              </button>
            </div>

            <div class={css.topbarRight}>
              <button
                type='button'
                class={`${css.iconBtn} ${css.densityBtn}`}
                id='soc-density-toggle'
                title='Toggle compact density'
                aria-label='Toggle compact density'
                aria-pressed='false'
                onclick={browser.toggleDensity}
              >
                <Icon
                  name='rows'
                  size={16}
                />
              </button>

              <button
                type='button'
                class={css.composeBtn}
                data-open-composer=''
                onclick={browser.openComposer}
              >
                <Icon
                  name='pencil-simple-line'
                  size={14}
                />
                <span>New post</span>
              </button>

              <button
                type='button'
                class={`${css.iconBtn} ${css.mobileDiscover}`}
                aria-label='Open discover panel'
                title='Discover'
                onclick={windowBrowser.openWindowAside}
              >
                <Icon
                  name='compass'
                  size={17}
                />
              </button>

              <button
                type='button'
                class={`${css.iconBtn} ${css.desktopAside}`}
                aria-label='Toggle inspector panel'
                title='Toggle inspector'
                onclick={windowBrowser.toggleWindowAside}
              >
                <Icon
                  name='sidebar-simple'
                  size={17}
                />
              </button>
            </div>
          </div>
        }
        asideHead={
          <div class={css.asideHead}>
            <div class={css.asideTitleGroup}>
              <button
                type='button'
                class={css.asideBack}
                id='soc-aside-back'
                aria-label='Back to Discover'
                hidden
                onclick={browser.closeProfile}
              >
                <Icon
                  name='arrow-left'
                  size={15}
                />
              </button>
              <span
                class={css.asideTitle}
                id='soc-aside-title'
              >
                Discover
              </span>
            </div>
            <button
              type='button'
              class={`${css.iconBtn} ${css.asideClose}`}
              aria-label='Close panel'
              onclick={windowBrowser.closeWindowDrawers}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </div>
        }
        aside={
          <div class={css.asideShell}>
            <div
              class={css.aside}
              id='soc-discover-pane'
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
                  placeholder='Search notes, @people, #topics'
                  aria-label='Search social feed'
                  oninput={browser.searchFeed}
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
                        class={css.onlineBtn}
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
                      class={css.topicRow}
                      data-filter-tag={topic.tag}
                      onclick={browser.filterByTag}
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
                      <div
                        class={css.followRow}
                        data-follow-card={id}
                      >
                        <button
                          type='button'
                          class={css.followInfo}
                          data-open-profile={id}
                          onclick={browser.openProfile}
                        >
                          <MemberAvatar
                            member={member}
                            size='sm'
                          />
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
                          onclick={browser.toggleFollow}
                        >
                          {member.following ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>

              <p class={css.asideNote}>
                Type <code>@</code> to mention or <code>#</code> to topic-link
                inline while writing. Press <code>N</code> to compose.
              </p>
            </div>

            <div
              class={css.profilePane}
              id='soc-profile-pane'
              hidden
            >
              <div
                class={css.profBanner}
                id='soc-prof-banner'
              />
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
                    onclick={browser.toggleFollow}
                  >
                    Follow
                  </button>
                </div>

                <div class={css.profIdentity}>
                  <strong id='soc-prof-name' />
                  <span
                    class={css.handle}
                    id='soc-prof-handle'
                  />
                </div>

                <p
                  class={css.profBio}
                  id='soc-prof-bio'
                />

                <div
                  class={css.profMeta}
                  id='soc-prof-meta'
                />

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
                    class={css.profFilter}
                    id='soc-prof-show-posts'
                    onclick={browser.filterProfilePosts}
                  >
                    Filter stream
                  </button>
                  <button
                    type='button'
                    class={`${css.profFilter} ${css.active}`}
                    id='soc-prof-clear'
                    onclick={browser.clearProfileFilter}
                  >
                    All posts
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <div class={css.streamWrap}>
          <div class={css.column}>
            <form
              class={css.composer}
              id='soc-inline-composer'
              autocomplete='off'
              onsubmit={browser.submitInlinePost}
            >
              <div class={css.spine}>
                <MemberAvatar
                  member={currentUser}
                  size='md'
                  showOnline
                />
              </div>

              <div class={css.composerMain}>
                <div class={css.composerField}>
                  <textarea
                    id='soc-inline-input'
                    class={css.composerInput}
                    rows={2}
                    maxlength={MAX_POST_LENGTH}
                    placeholder='What’s unfolding? Type #topic or @mention naturally…'
                    aria-label='Write a note'
                    oninput={browser.updateInlineComposer}
                    onkeydown={browser.handleInlineKeydown}
                  />
                  <div
                    class={css.autocomplete}
                    id='soc-inline-ac'
                    role='listbox'
                    hidden
                    onclick={browser.handleAcList}
                  />
                </div>

                <div class={css.composerFoot}>
                  <div class={css.composerTools}>
                    <button
                      type='button'
                      class={css.iconBtn}
                      data-open-composer='photo'
                      title='Add photo with alt text'
                      aria-label='Add photo with alt text'
                      onclick={browser.openComposer}
                    >
                      <Icon
                        name='image'
                        size={17}
                      />
                    </button>
                    <button
                      type='button'
                      class={css.iconBtn}
                      data-open-composer='poll'
                      title='Create poll'
                      aria-label='Create poll'
                      onclick={browser.openComposer}
                    >
                      <Icon
                        name='chart-bar-horizontal'
                        size={17}
                      />
                    </button>
                    <button
                      type='button'
                      class={css.iconBtn}
                      data-open-composer='thread'
                      title='Start a multi-post thread'
                      aria-label='Start a multi-post thread'
                      onclick={browser.openComposer}
                    >
                      <Icon
                        name='list-plus'
                        size={17}
                      />
                    </button>
                  </div>

                  <div class={css.composerSubmitRow}>
                    <span
                      class={css.charWrap}
                      title='Characters remaining'
                    >
                      <svg
                        width='20'
                        height='20'
                        viewBox='0 0 20 20'
                        aria-hidden='true'
                      >
                        <circle
                          cx='10'
                          cy='10'
                          r={String(RING_RADIUS)}
                          fill='none'
                          stroke='var(--line-strong)'
                          stroke-width='2'
                        />
                        <circle
                          id='soc-inline-ring'
                          cx='10'
                          cy='10'
                          r={String(RING_RADIUS)}
                          fill='none'
                          stroke='var(--accent)'
                          stroke-width='2'
                          stroke-linecap='round'
                          stroke-dasharray={String(RING_CIRCUMFERENCE)}
                          stroke-dashoffset={String(RING_CIRCUMFERENCE)}
                          transform='rotate(-90 10 10)'
                        />
                      </svg>
                    </span>

                    <button
                      type='submit'
                      class={css.postSubmit}
                      id='soc-inline-submit'
                      disabled
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </form>

            <div
              class={css.subbar}
              id='soc-media-bar'
              hidden
            >
              <span>Visual archive</span>
              <div class={css.layoutToggle}>
                <button
                  type='button'
                  class={`${css.layoutBtn} ${css.active}`}
                  data-media-view='stream'
                  aria-pressed='true'
                  onclick={browser.selectMediaView}
                >
                  <Icon
                    name='rows'
                    size={13}
                  />
                  <span>Stream</span>
                </button>
                <button
                  type='button'
                  class={css.layoutBtn}
                  data-media-view='grid'
                  aria-pressed='false'
                  onclick={browser.selectMediaView}
                >
                  <Icon
                    name='squares-four'
                    size={13}
                  />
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
              <Icon
                name='arrow-up'
                size={13}
              />
              <span>2 new notes from Hana &amp; Daniel</span>
            </button>

            <div
              class={css.feed}
              id='soc-feed'
              onclick={browser.handleFeed}
              onsubmit={browser.submitFeedForm}
            >
              {ARRIVAL_POSTS.map((post) => (
                <PostEntry
                  post={post}
                  isArrival
                />
              ))}
              {SOCIAL_POSTS.map((post) => (
                <PostEntry post={post} />
              ))}
            </div>

            <div
              class={css.empty}
              id='soc-empty'
              hidden
            >
              <Icon
                name='tray'
                size={26}
              />
              <p id='soc-empty-text'>No notes match this view yet.</p>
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

      <dialog
        class={css.composeDialog}
        id='soc-compose-dialog'
        aria-label='Compose note or thread'
        onclick={browser.dismissComposeDialog}
      >
        <form
          class={css.modalForm}
          id='soc-modal-form'
          autocomplete='off'
          onsubmit={browser.submitModalPost}
        >
          <header class={css.modalBar}>
            <button
              type='button'
              class={css.modalCancel}
              id='soc-modal-close'
              onclick={browser.closeComposeModal}
            >
              Cancel
            </button>
            <strong
              class={css.modalTitle}
              id='soc-modal-title'
            >
              New note
            </strong>
            <button
              type='submit'
              class={css.postSubmit}
              id='soc-modal-submit'
              disabled
            >
              Publish
            </button>
          </header>

          <div
            class={css.modalBody}
            id='soc-modal-body'
          >
            <div
              class={css.threadDrafts}
              id='soc-thread-drafts'
              onclick={browser.handleDrafts}
              oninput={browser.updateDrafts}
            />

            <div
              class={css.quoteDraft}
              id='soc-quote-draft'
              hidden
            >
              <div class={css.quoteDraftHead}>
                <strong id='soc-qd-name' />
                <span
                  class={css.handle}
                  id='soc-qd-handle'
                />
                <span class={css.dot}>·</span>
                <span
                  class={css.time}
                  id='soc-qd-time'
                />
                <button
                  type='button'
                  class={css.qdRemove}
                  id='soc-qd-remove'
                  aria-label='Remove quote'
                  onclick={browser.removeQuoteDraft}
                >
                  <Icon
                    name='x'
                    size={13}
                  />
                </button>
              </div>
              <p id='soc-qd-text' />
            </div>

            <div
              class={css.photoDraft}
              id='soc-photo-draft'
              hidden
            >
              <div class={css.photoDraftImg}>
                <img
                  id='soc-pd-img'
                  alt=''
                />
                <button
                  type='button'
                  class={css.previewRemove}
                  id='soc-pd-remove'
                  aria-label='Remove photo'
                  onclick={browser.removeDraftPhoto}
                >
                  <Icon
                    name='x'
                    size={13}
                  />
                </button>
              </div>
              <input
                type='text'
                class={css.altInput}
                id='soc-pd-alt'
                placeholder='Add alt text describing this image…'
                aria-label='Image alt text'
              />
            </div>

            <div
              class={css.photoDrawer}
              id='soc-photo-drawer'
              hidden
            >
              <div class={css.presets}>
                {COMPOSER_PHOTO_PRESETS.map((preset) => (
                  <button
                    type='button'
                    class={css.presetBtn}
                    data-modal-preset-src={preset.src}
                    data-modal-preset-alt={preset.alt}
                    data-modal-preset-caption={preset.caption}
                    onclick={browser.addPresetPhoto}
                  >
                    <img
                      src={preset.src}
                      alt={preset.alt}
                      loading='lazy'
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
              <div class={css.urlRow}>
                <input
                  type='url'
                  class={css.altInput}
                  id='soc-photo-url'
                  placeholder='Or paste an image URL…'
                />
                <button
                  type='button'
                  class={css.replySubmit}
                  id='soc-photo-url-add'
                  onclick={browser.addPhotoUrl}
                >
                  Attach
                </button>
              </div>
            </div>

            <div
              class={css.pollBuilder}
              id='soc-poll-builder'
              hidden
              oninput={browser.updatePollBuilder}
            >
              <div class={css.pbHead}>
                <span>Interactive poll</span>
                <button
                  type='button'
                  class={css.filterClear}
                  id='soc-poll-remove'
                  onclick={browser.removePoll}
                >
                  Remove
                </button>
              </div>
              <input
                type='text'
                class={css.altInput}
                id='soc-pb-q'
                placeholder='Ask a question…'
              />
              <div class={css.pbOpts}>
                <input
                  type='text'
                  class={css.altInput}
                  data-pb-opt=''
                  placeholder='Option 1'
                />
                <input
                  type='text'
                  class={css.altInput}
                  data-pb-opt=''
                  placeholder='Option 2'
                />
                <input
                  type='text'
                  class={css.altInput}
                  data-pb-opt=''
                  placeholder='Option 3 (optional)'
                />
              </div>
            </div>
          </div>

          <footer class={css.modalFoot}>
            <div class={css.composerTools}>
              <button
                type='button'
                class={css.iconBtn}
                id='soc-modal-photo-btn'
                title='Attach photo'
                aria-label='Attach photo'
                onclick={browser.togglePhotoPanel}
              >
                <Icon
                  name='image'
                  size={17}
                />
              </button>
              <button
                type='button'
                class={css.iconBtn}
                id='soc-modal-poll-btn'
                title='Attach poll'
                aria-label='Attach poll'
                onclick={browser.togglePollPanel}
              >
                <Icon
                  name='chart-bar-horizontal'
                  size={17}
                />
              </button>
            </div>

            <button
              type='button'
              class={css.addThreadBtn}
              id='soc-add-thread-btn'
              onclick={browser.addThreadNote}
            >
              <Icon
                name='plus'
                size={13}
              />
              <span>Add to thread</span>
            </button>
          </footer>
        </form>
      </dialog>

      <div
        class={css.altPopover}
        id='soc-alt-popover'
        role='dialog'
        aria-label='Image description'
        hidden
      >
        <div class={css.altPopHead}>
          <strong>Image description</strong>
          <button
            type='button'
            class={css.iconBtn}
            id='soc-alt-pop-close'
            aria-label='Close description'
            onclick={browser.closeAltPopover}
          >
            <Icon
              name='x'
              size={14}
            />
          </button>
        </div>
        <p id='soc-alt-pop-text' />
      </div>

      <dialog
        class={css.lightbox}
        id='soc-lightbox'
        aria-label='Image preview'
        onclick={browser.dismissLightbox}
      >
        <div class={css.lbInner}>
          <div class={css.lbBar}>
            <div class={css.lbCredit}>
              <strong id='soc-lb-author' />
              <span id='soc-lb-meta' />
            </div>
            <div class={css.lbRight}>
              <span
                class={css.lbCounter}
                id='soc-lb-counter'
              />
              <button
                type='button'
                class={css.iconBtn}
                id='soc-lb-close'
                aria-label='Close image preview'
                onclick={browser.closeLightbox}
              >
                <Icon
                  name='x'
                  size={18}
                />
              </button>
            </div>
          </div>
          <div class={css.lbStage}>
            <button
              type='button'
              class={`${css.lbNav} ${css.lbPrev}`}
              id='soc-lb-prev'
              aria-label='Previous photo'
              hidden
              onclick={browser.prevLightboxSlide}
            >
              <Icon
                name='caret-left'
                size={18}
              />
            </button>
            <img
              id='soc-lb-img'
              alt=''
            />
            <button
              type='button'
              class={`${css.lbNav} ${css.lbNext}`}
              id='soc-lb-next'
              aria-label='Next photo'
              hidden
              onclick={browser.nextLightboxSlide}
            >
              <Icon
                name='caret-right'
                size={18}
              />
            </button>
          </div>
          <div class={css.lbFoot}>
            <p
              class={css.lbCaption}
              id='soc-lb-caption'
            />
            <p
              class={css.lbAlt}
              id='soc-lb-alt'
            />
          </div>
        </div>
      </dialog>
    </div>
    </Shell>
  )
}

export default SocialView
