import { Icon } from '#ui'
import {
  closeWindowDrawers,
  openWindowAside,
  toggleWindowAside
} from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import {
  onAcListClick,
  onAddThreadClick,
  onAltPopCloseClick,
  onArrivalPillClick,
  onAsideBackClick,
  onComposeDialogClick,
  onDensityToggleClick,
  onDraftsClick,
  onDraftsInput,
  onEmptyResetClick,
  onFeedClick,
  onFeedSubmit,
  onFilterClearClick,
  onFilterTagClick,
  onFollowClick,
  onInlineFormSubmit,
  onInlineInput,
  onInlineKeydown,
  onLightboxBackdropClick,
  onLightboxCloseClick,
  onLightboxNextClick,
  onLightboxPrevClick,
  onMediaViewClick,
  onModalCloseClick,
  onModalFormSubmit,
  onModalPhotoBtnClick,
  onModalPollBtnClick,
  onModalPresetClick,
  onOpenComposerClick,
  onOpenProfileClick,
  onPhotoDraftRemoveClick,
  onPhotoUrlAddClick,
  onPollBuilderInput,
  onPollRemoveClick,
  onProfClearClick,
  onProfShowPostsClick,
  onQuoteDraftRemoveClick,
  onSearchInput,
  onTabClick
} from './browser.ts'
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
          class='soc-inline-token'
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
            class='soc-inline-token soc-inline-mention'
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
  const classes = member.illustrated
    ? `soc-avatar soc-avatar--${size} is-illus`
    : `soc-avatar soc-avatar--${size}`

  return (
    <span class='soc-av-wrap'>
      <img
        src={member.avatar}
        alt={member.name}
        class={classes}
        loading='lazy'
      />
      {showOnline && member.online ? (
        <span
          class='soc-online-dot'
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
      ? 'soc-media soc-media--mosaic'
      : photos.length === 2
        ? 'soc-media soc-media--duo'
        : 'soc-media soc-media--single'

  return (
    <div
      class={layoutClass}
      data-post-media={post.id}
    >
      {photos.map((photo, index) => (
        <div class='soc-photo-frame'>
          <button
            type='button'
            class='soc-photo-btn'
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
              class='soc-alt-badge'
              data-alt-open=''
              data-alt-text={photo.alt}
              aria-label='Read image description'
              title='Image description'
            >
              ALT
            </button>
          ) : null}
          {photos.length === 1 && photo.meta ? (
            <span class='soc-photo-meta'>{photo.meta}</span>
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
      class='soc-swatches'
      role='group'
      aria-label='Preview live studio themes'
    >
      {post.swatches.map((swatch) => (
        <button
          type='button'
          class='soc-swatch'
          data-theme-switch={swatch.id}
          title={`Switch workspace to ${swatch.name}`}
          style={`--sw-bg:${swatch.bg};--sw-surface:${swatch.surface};--sw-accent:${swatch.accent};--sw-ink:${swatch.ink}`}
        >
          <span class='soc-swatch-chip'>
            <span class='soc-swatch-bar' />
            <span class='soc-swatch-dot' />
          </span>
          <span class='soc-swatch-foot'>
            <span class='soc-swatch-name'>{swatch.name}</span>
            <Icon
              name='arrow-up-right'
              size={10}
              class='soc-swatch-arrow'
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
    <div class='soc-code'>
      <div class='soc-code-bar'>
        <span class='soc-code-file'>
          <Icon
            name='code'
            size={13}
          />
          <span>{post.code.filename}</span>
        </span>
        <button
          type='button'
          class='soc-code-copy'
          data-copy-code=''
        >
          <Icon
            name='copy'
            size={13}
          />
          <span data-copy-label=''>Copy</span>
        </button>
      </div>
      <pre class='soc-code-pre'>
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
      class='soc-poll'
      data-poll={post.id}
      data-has-vote='false'
    >
      <div class='soc-poll-head'>
        <span class='soc-poll-q'>{post.poll.question}</span>
        <span class='soc-poll-meta'>
          <span data-poll-total=''>{String(totalVotes)}</span> votes ·{' '}
          {post.poll.closesIn}
        </span>
      </div>
      <div class='soc-poll-options'>
        {post.poll.options.map((option) => {
          const pct =
            totalVotes > 0
              ? Math.round((option.votes / totalVotes) * 100)
              : 0

          return (
            <button
              type='button'
              class='soc-poll-opt'
              data-poll-opt={option.id}
              data-base-votes={String(option.votes)}
              style={`--poll-pct:${pct}%`}
            >
              <span
                class='soc-poll-fill'
                aria-hidden='true'
              />
              <span class='soc-poll-label'>{option.label}</span>
              <span
                class='soc-poll-pct'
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
    <blockquote class='soc-quote'>
      <div class='soc-quote-head'>
        <button
          type='button'
          class='soc-quote-author'
          data-open-profile={quotedAuthor.id}
        >
          <MemberAvatar
            member={quotedAuthor}
            size='xs'
          />
          <strong class='soc-quote-name'>{quotedAuthor.name}</strong>
          <span class='soc-quote-handle'>{quotedAuthor.handle}</span>
        </button>
        <span class='soc-dot'>·</span>
        <span class='soc-quote-time'>{post.quote.time}</span>
      </div>
      <p class='soc-quote-text'>{renderRichText(post.quote.text)}</p>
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
      class='soc-link-card'
    >
      <div class='soc-link-thumb'>
        <img
          src={post.link.image}
          alt={post.link.title}
          loading='lazy'
        />
      </div>
      <div class='soc-link-body'>
        <span class='soc-link-domain'>
          {post.link.domain}
          <Icon
            name='arrow-up-right'
            size={12}
          />
        </span>
        <strong class='soc-link-title'>{post.link.title}</strong>
        <p class='soc-link-excerpt'>{post.link.excerpt}</p>
        <span class='soc-link-meta'>{post.link.meta}</span>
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
    <footer class='soc-actions'>
      <button
        type='button'
        class='soc-act'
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

      <div class='soc-repost-wrap'>
        <button
          type='button'
          class={post.defaultReposted ? 'soc-act is-reposted' : 'soc-act'}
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
          class='soc-menu'
          role='menu'
          data-repost-popover=''
          hidden
        >
          <button
            type='button'
            role='menuitem'
            class='soc-menu-item'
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
            class='soc-menu-item'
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
        class={post.defaultLiked ? 'soc-act is-liked' : 'soc-act'}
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
        class={post.defaultSaved ? 'soc-act is-saved' : 'soc-act'}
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
        class='soc-act soc-act--share'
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
      class={hasThread ? 'soc-post has-thread' : 'soc-post'}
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
        <div class='soc-eyebrow'>
          <Icon
            name='push-pin-simple'
            size={12}
          />
          <span>Pinned note</span>
        </div>
      ) : null}

      {post.repostedBy ? (
        <div class='soc-eyebrow'>
          <Icon
            name='repeat'
            size={12}
          />
          <span>Reposted by {post.repostedBy}</span>
        </div>
      ) : null}

      <div class='soc-post-row'>
        <div class='soc-spine'>
          <button
            type='button'
            class='soc-author-av'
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
              class='soc-spine-line'
              aria-hidden='true'
            />
          ) : null}
        </div>

        <div class='soc-post-main'>
          <header class='soc-post-head'>
            <button
              type='button'
              class='soc-author-name'
              data-open-profile={post.authorId}
            >
              {author.name}
            </button>
            <span class='soc-handle'>{author.handle}</span>
            <span class='soc-dot'>·</span>
            <span class='soc-time'>{post.time}</span>
          </header>

          <p class='soc-post-text'>{renderRichText(post.text)}</p>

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
        <div class='soc-thread-parts'>
          {post.threadNotes.map((note, idx) => {
            const isLast = idx === post.threadNotes!.length - 1
            return (
              <div
                class='soc-post-row soc-thread-part'
                data-thread-note={note.id}
              >
                <div class='soc-spine'>
                  <button
                    type='button'
                    class='soc-author-av'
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
                      class='soc-spine-line'
                      aria-hidden='true'
                    />
                  ) : null}
                </div>
                <div class='soc-post-main'>
                  <header class='soc-post-head'>
                    <button
                      type='button'
                      class='soc-author-name'
                      data-open-profile={post.authorId}
                    >
                      {author.name}
                    </button>
                    <span class='soc-thread-index'>
                      {String(idx + 2)}/{String(post.threadNotes!.length + 1)}
                    </span>
                    <span class='soc-dot'>·</span>
                    <span class='soc-time'>{note.time}</span>
                  </header>
                  <p class='soc-post-text'>{renderRichText(note.text)}</p>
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
        class='soc-replies'
        data-replies-drawer=''
        hidden
      >
        <div
          class='soc-reply-list'
          data-reply-list=''
        >
          {post.replies.map((reply) => {
            const replyAuthor = MEMBERS[reply.authorId]
            if (!replyAuthor) {
              return null
            }

            return (
              <div
                class='soc-reply'
                data-reply-id={reply.id}
              >
                <div class='soc-reply-spine'>
                  <button
                    type='button'
                    class='soc-author-av'
                    data-open-profile={reply.authorId}
                    aria-label={`View ${replyAuthor.name}'s profile`}
                  >
                    <MemberAvatar
                      member={replyAuthor}
                      size='sm'
                    />
                  </button>
                  <span
                    class='soc-spine-line'
                    aria-hidden='true'
                  />
                </div>
                <div class='soc-reply-body'>
                  <div class='soc-reply-head'>
                    <button
                      type='button'
                      class='soc-author-name'
                      data-open-profile={reply.authorId}
                    >
                      {replyAuthor.name}
                    </button>
                    <span class='soc-handle'>{replyAuthor.handle}</span>
                    <span class='soc-dot'>·</span>
                    <span class='soc-time'>{reply.time}</span>
                  </div>
                  <p class='soc-reply-text'>
                    {renderRichText(reply.text)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <form
          class='soc-reply-form'
          data-reply-form=''
        >
          <MemberAvatar
            member={MEMBERS[CURRENT_USER_ID]}
            size='sm'
          />
          <input
            type='text'
            class='soc-reply-input'
            placeholder={`Reply to ${author.handle}…`}
            aria-label={`Reply to ${author.name}`}
            maxlength={240}
          />
          <button
            type='submit'
            class='soc-reply-submit'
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
      class='soc-grid-tile'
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
      <span class='soc-grid-overlay'>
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
    <div
      class='social'
      id='social-root'
      data-density='comfortable'
      data-media-layout='stream'
      data-members={JSON.stringify(memberPayload)}
      data-topics={JSON.stringify(topicsPayload)}
    >
      <Window
        topbar={
          <div class='soc-topbar'>
            <div class='soc-topbar-left'>
              <h1 class='soc-title'>Social</h1>
              <span class='soc-live-meta'>
                <span
                  class='soc-live-dot'
                  aria-hidden='true'
                />
                <span>{String(ONLINE_MEMBER_IDS.length)} online</span>
              </span>
            </div>

            <div
              class='soc-tabs'
              role='tablist'
              aria-label='Feeds'
              data-soc-tabs=''
            >
              <span
                class='soc-tab-glider'
                data-soc-glider=''
                aria-hidden='true'
              />
              <button
                type='button'
                role='tab'
                class='soc-tab is-active'
                aria-selected='true'
                data-tab='for-you'
                onclick={onTabClick}
              >
                For You
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='following'
                onclick={onTabClick}
              >
                Following
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='media'
                onclick={onTabClick}
              >
                Media
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='saved'
                onclick={onTabClick}
              >
                Saved
              </button>
            </div>

            <div class='soc-topbar-right'>
              <button
                type='button'
                class='soc-icon-btn soc-density-btn'
                id='soc-density-toggle'
                title='Toggle compact density'
                aria-label='Toggle compact density'
                aria-pressed='false'
                onclick={onDensityToggleClick}
              >
                <Icon
                  name='rows'
                  size={16}
                />
              </button>

              <button
                type='button'
                class='soc-compose-btn'
                data-open-composer=''
                onclick={onOpenComposerClick}
              >
                <Icon
                  name='pencil-simple-line'
                  size={14}
                />
                <span>New post</span>
              </button>

              <button
                type='button'
                class='soc-icon-btn soc-mobile-discover'
                aria-label='Open discover panel'
                title='Discover'
                onclick={openWindowAside}
              >
                <Icon
                  name='compass'
                  size={17}
                />
              </button>

              <button
                type='button'
                class='soc-icon-btn soc-desktop-aside'
                aria-label='Toggle inspector panel'
                title='Toggle inspector'
                onclick={toggleWindowAside}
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
          <div class='soc-aside-head'>
            <div class='soc-aside-title-group'>
              <button
                type='button'
                class='soc-aside-back'
                id='soc-aside-back'
                aria-label='Back to Discover'
                hidden
                onclick={onAsideBackClick}
              >
                <Icon
                  name='arrow-left'
                  size={15}
                />
              </button>
              <span
                class='soc-aside-title'
                id='soc-aside-title'
              >
                Discover
              </span>
            </div>
            <button
              type='button'
              class='soc-icon-btn soc-aside-close'
              aria-label='Close panel'
              onclick={closeWindowDrawers}
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </div>
        }
        aside={
          <div class='soc-aside-shell'>
            <div
              class='soc-aside'
              id='soc-discover-pane'
            >
              <div class='soc-search-wrap'>
                <Icon
                  name='magnifying-glass'
                  size={15}
                  class='soc-search-ic'
                />
                <input
                  type='search'
                  class='soc-search'
                  id='soc-search'
                  placeholder='Search notes, @people, #topics'
                  aria-label='Search social feed'
                  oninput={onSearchInput}
                />
                <kbd class='soc-search-kbd'>/</kbd>
              </div>

              <section class='soc-panel'>
                <div class='soc-panel-head'>
                  <h2>Online</h2>
                  <span class='soc-panel-meta'>Now</span>
                </div>
                <div class='soc-online-row'>
                  {ONLINE_MEMBER_IDS.map((id) => {
                    const member = MEMBERS[id]
                    if (!member) {
                      return null
                    }
                    return (
                      <button
                        type='button'
                        class='soc-online-btn'
                        data-open-profile={id}
                        title={`${member.name} (${member.handle})`}
                        aria-label={`View ${member.name}'s profile`}
                        onclick={onOpenProfileClick}
                      >
                        <MemberAvatar
                          member={member}
                          size='md'
                          showOnline
                        />
                        <span class='soc-online-first'>
                          {member.name.split(' ')[0]}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section class='soc-panel'>
                <div class='soc-panel-head'>
                  <h2>Active topics</h2>
                  <span class='soc-panel-meta'>24h</span>
                </div>
                <div class='soc-topics'>
                  {TRENDING_TOPICS.map((topic) => (
                    <button
                      type='button'
                      class='soc-topic-row'
                      data-filter-tag={topic.tag}
                      onclick={onFilterTagClick}
                    >
                      <span class='soc-topic-main'>
                        <strong class='soc-topic-name'>
                          #{topic.tag}
                        </strong>
                        <span class='soc-topic-cat'>{topic.category}</span>
                      </span>
                      <span class='soc-topic-right'>
                        <span
                          class='soc-spark'
                          aria-hidden='true'
                        >
                          <span style={`width:${topic.trend}%`} />
                        </span>
                        <span class='soc-topic-count'>
                          {String(topic.posts)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section class='soc-panel'>
                <div class='soc-panel-head'>
                  <h2>People</h2>
                </div>
                <div class='soc-follow-list'>
                  {SUGGESTED_FOLLOW_IDS.map((id) => {
                    const member = MEMBERS[id]
                    if (!member) {
                      return null
                    }
                    return (
                      <div
                        class='soc-follow-row'
                        data-follow-card={id}
                      >
                        <button
                          type='button'
                          class='soc-follow-info'
                          data-open-profile={id}
                          onclick={onOpenProfileClick}
                        >
                          <MemberAvatar
                            member={member}
                            size='sm'
                          />
                          <span class='soc-follow-text'>
                            <strong>{member.name}</strong>
                            <span>{member.handle}</span>
                          </span>
                        </button>
                        <button
                          type='button'
                          class={
                            member.following
                              ? 'soc-follow-btn is-following'
                              : 'soc-follow-btn'
                          }
                          data-follow-btn={id}
                          aria-pressed={member.following ? 'true' : 'false'}
                          onclick={onFollowClick}
                        >
                          {member.following ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>

              <p class='soc-aside-note'>
                Type <code>@</code> to mention or <code>#</code> to topic-link
                inline while writing. Press <code>N</code> to compose.
              </p>
            </div>

            <div
              class='soc-profile-pane'
              id='soc-profile-pane'
              hidden
            >
              <div
                class='soc-prof-banner'
                id='soc-prof-banner'
              />
              <div class='soc-prof-body'>
                <div class='soc-prof-top'>
                  <img
                    class='soc-prof-avatar'
                    id='soc-prof-avatar'
                    alt=''
                  />
                  <button
                    type='button'
                    class='soc-follow-btn'
                    id='soc-prof-follow'
                    onclick={onFollowClick}
                  >
                    Follow
                  </button>
                </div>

                <div class='soc-prof-identity'>
                  <strong id='soc-prof-name' />
                  <span
                    class='soc-handle'
                    id='soc-prof-handle'
                  />
                </div>

                <p
                  class='soc-prof-bio'
                  id='soc-prof-bio'
                />

                <div
                  class='soc-prof-meta'
                  id='soc-prof-meta'
                />

                <div class='soc-prof-counts'>
                  <span>
                    <strong id='soc-prof-following'>0</strong> following
                  </span>
                  <span>
                    <strong id='soc-prof-followers'>0</strong> followers
                  </span>
                </div>

                <div class='soc-prof-actions'>
                  <button
                    type='button'
                    class='soc-prof-filter'
                    id='soc-prof-show-posts'
                    onclick={onProfShowPostsClick}
                  >
                    Filter stream
                  </button>
                  <button
                    type='button'
                    class='soc-prof-filter is-active'
                    id='soc-prof-clear'
                    onclick={onProfClearClick}
                  >
                    All posts
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <div class='soc-stream-wrap'>
          <div class='soc-column'>
            <form
              class='soc-composer'
              id='soc-inline-composer'
              autocomplete='off'
              onsubmit={onInlineFormSubmit}
            >
              <div class='soc-spine'>
                <MemberAvatar
                  member={currentUser}
                  size='md'
                  showOnline
                />
              </div>

              <div class='soc-composer-main'>
                <div class='soc-composer-field'>
                  <textarea
                    id='soc-inline-input'
                    class='soc-composer-input'
                    rows={2}
                    maxlength={MAX_POST_LENGTH}
                    placeholder='What’s unfolding? Type #topic or @mention naturally…'
                    aria-label='Write a note'
                    oninput={onInlineInput}
                    onkeydown={onInlineKeydown}
                  />
                  <div
                    class='soc-autocomplete'
                    id='soc-inline-ac'
                    role='listbox'
                    hidden
                    onclick={onAcListClick}
                  />
                </div>

                <div class='soc-composer-foot'>
                  <div class='soc-composer-tools'>
                    <button
                      type='button'
                      class='soc-icon-btn'
                      data-open-composer='photo'
                      title='Add photo with alt text'
                      aria-label='Add photo with alt text'
                      onclick={onOpenComposerClick}
                    >
                      <Icon
                        name='image'
                        size={17}
                      />
                    </button>
                    <button
                      type='button'
                      class='soc-icon-btn'
                      data-open-composer='poll'
                      title='Create poll'
                      aria-label='Create poll'
                      onclick={onOpenComposerClick}
                    >
                      <Icon
                        name='chart-bar-horizontal'
                        size={17}
                      />
                    </button>
                    <button
                      type='button'
                      class='soc-icon-btn'
                      data-open-composer='thread'
                      title='Start a multi-post thread'
                      aria-label='Start a multi-post thread'
                      onclick={onOpenComposerClick}
                    >
                      <Icon
                        name='list-plus'
                        size={17}
                      />
                    </button>
                  </div>

                  <div class='soc-composer-submit-row'>
                    <span
                      class='soc-char-wrap'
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
                      class='soc-post-submit'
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
              class='soc-subbar'
              id='soc-media-bar'
              hidden
            >
              <span class='soc-subbar-label'>Visual archive</span>
              <div class='soc-layout-toggle'>
                <button
                  type='button'
                  class='soc-layout-btn is-active'
                  data-media-view='stream'
                  aria-pressed='true'
                  onclick={onMediaViewClick}
                >
                  <Icon
                    name='rows'
                    size={13}
                  />
                  <span>Stream</span>
                </button>
                <button
                  type='button'
                  class='soc-layout-btn'
                  data-media-view='grid'
                  aria-pressed='false'
                  onclick={onMediaViewClick}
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
              class='soc-filter-banner'
              id='soc-filter-banner'
              hidden
            >
              <span id='soc-filter-text' />
              <button
                type='button'
                class='soc-filter-clear'
                id='soc-filter-clear'
                onclick={onFilterClearClick}
              >
                Clear
              </button>
            </div>

            <div
              class='soc-media-grid'
              id='soc-media-grid'
              hidden
              onclick={onFeedClick}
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
              class='soc-arrival-pill'
              id='soc-arrival-pill'
              hidden
              onclick={onArrivalPillClick}
            >
              <Icon
                name='arrow-up'
                size={13}
              />
              <span>2 new notes from Hana &amp; Daniel</span>
            </button>

            <div
              class='soc-feed'
              id='soc-feed'
              onclick={onFeedClick}
              onsubmit={onFeedSubmit}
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
              class='soc-empty'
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
                class='soc-empty-btn'
                id='soc-empty-reset'
                onclick={onEmptyResetClick}
              >
                Back to For You
              </button>
            </div>
          </div>
        </div>
      </Window>

      <dialog
        class='soc-compose-dialog'
        id='soc-compose-dialog'
        aria-label='Compose note or thread'
        onclick={onComposeDialogClick}
      >
        <form
          class='soc-modal-form'
          id='soc-modal-form'
          autocomplete='off'
          onsubmit={onModalFormSubmit}
        >
          <header class='soc-modal-bar'>
            <button
              type='button'
              class='soc-modal-cancel'
              id='soc-modal-close'
              onclick={onModalCloseClick}
            >
              Cancel
            </button>
            <strong
              class='soc-modal-title'
              id='soc-modal-title'
            >
              New note
            </strong>
            <button
              type='submit'
              class='soc-post-submit'
              id='soc-modal-submit'
              disabled
            >
              Publish
            </button>
          </header>

          <div
            class='soc-modal-body'
            id='soc-modal-body'
          >
            <div
              class='soc-thread-drafts'
              id='soc-thread-drafts'
              onclick={onDraftsClick}
              oninput={onDraftsInput}
            />

            <div
              class='soc-quote-draft'
              id='soc-quote-draft'
              hidden
            >
              <div class='soc-quote-draft-head'>
                <strong id='soc-qd-name' />
                <span
                  class='soc-handle'
                  id='soc-qd-handle'
                />
                <span class='soc-dot'>·</span>
                <span
                  class='soc-time'
                  id='soc-qd-time'
                />
                <button
                  type='button'
                  class='soc-qd-remove'
                  id='soc-qd-remove'
                  aria-label='Remove quote'
                  onclick={onQuoteDraftRemoveClick}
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
              class='soc-photo-draft'
              id='soc-photo-draft'
              hidden
            >
              <div class='soc-photo-draft-img'>
                <img
                  id='soc-pd-img'
                  alt=''
                />
                <button
                  type='button'
                  class='soc-preview-remove'
                  id='soc-pd-remove'
                  aria-label='Remove photo'
                  onclick={onPhotoDraftRemoveClick}
                >
                  <Icon
                    name='x'
                    size={13}
                  />
                </button>
              </div>
              <input
                type='text'
                class='soc-alt-input'
                id='soc-pd-alt'
                placeholder='Add alt text describing this image…'
                aria-label='Image alt text'
              />
            </div>

            <div
              class='soc-photo-drawer'
              id='soc-photo-drawer'
              hidden
            >
              <div class='soc-presets'>
                {COMPOSER_PHOTO_PRESETS.map((preset) => (
                  <button
                    type='button'
                    class='soc-preset-btn'
                    data-modal-preset-src={preset.src}
                    data-modal-preset-alt={preset.alt}
                    data-modal-preset-caption={preset.caption}
                    onclick={onModalPresetClick}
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
              <div class='soc-url-row'>
                <input
                  type='url'
                  class='soc-alt-input'
                  id='soc-photo-url'
                  placeholder='Or paste an image URL…'
                />
                <button
                  type='button'
                  class='soc-reply-submit'
                  id='soc-photo-url-add'
                  onclick={onPhotoUrlAddClick}
                >
                  Attach
                </button>
              </div>
            </div>

            <div
              class='soc-poll-builder'
              id='soc-poll-builder'
              hidden
              oninput={onPollBuilderInput}
            >
              <div class='soc-pb-head'>
                <span>Interactive poll</span>
                <button
                  type='button'
                  class='soc-filter-clear'
                  id='soc-poll-remove'
                  onclick={onPollRemoveClick}
                >
                  Remove
                </button>
              </div>
              <input
                type='text'
                class='soc-alt-input'
                id='soc-pb-q'
                placeholder='Ask a question…'
              />
              <div class='soc-pb-opts'>
                <input
                  type='text'
                  class='soc-alt-input'
                  data-pb-opt=''
                  placeholder='Option 1'
                />
                <input
                  type='text'
                  class='soc-alt-input'
                  data-pb-opt=''
                  placeholder='Option 2'
                />
                <input
                  type='text'
                  class='soc-alt-input'
                  data-pb-opt=''
                  placeholder='Option 3 (optional)'
                />
              </div>
            </div>
          </div>

          <footer class='soc-modal-foot'>
            <div class='soc-composer-tools'>
              <button
                type='button'
                class='soc-icon-btn'
                id='soc-modal-photo-btn'
                title='Attach photo'
                aria-label='Attach photo'
                onclick={onModalPhotoBtnClick}
              >
                <Icon
                  name='image'
                  size={17}
                />
              </button>
              <button
                type='button'
                class='soc-icon-btn'
                id='soc-modal-poll-btn'
                title='Attach poll'
                aria-label='Attach poll'
                onclick={onModalPollBtnClick}
              >
                <Icon
                  name='chart-bar-horizontal'
                  size={17}
                />
              </button>
            </div>

            <button
              type='button'
              class='soc-add-thread-btn'
              id='soc-add-thread-btn'
              onclick={onAddThreadClick}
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
        class='soc-alt-popover'
        id='soc-alt-popover'
        role='dialog'
        aria-label='Image description'
        hidden
      >
        <div class='soc-alt-pop-head'>
          <strong>Image description</strong>
          <button
            type='button'
            class='soc-icon-btn'
            id='soc-alt-pop-close'
            aria-label='Close description'
            onclick={onAltPopCloseClick}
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
        class='soc-lightbox'
        id='soc-lightbox'
        aria-label='Image preview'
        onclick={onLightboxBackdropClick}
      >
        <div class='soc-lb-inner'>
          <div class='soc-lb-bar'>
            <div class='soc-lb-credit'>
              <strong id='soc-lb-author' />
              <span id='soc-lb-meta' />
            </div>
            <div class='soc-lb-right'>
              <span
                class='soc-lb-counter'
                id='soc-lb-counter'
              />
              <button
                type='button'
                class='soc-icon-btn'
                id='soc-lb-close'
                aria-label='Close image preview'
                onclick={onLightboxCloseClick}
              >
                <Icon
                  name='x'
                  size={18}
                />
              </button>
            </div>
          </div>
          <div class='soc-lb-stage'>
            <button
              type='button'
              class='soc-lb-nav soc-lb-prev'
              id='soc-lb-prev'
              aria-label='Previous photo'
              hidden
              onclick={onLightboxPrevClick}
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
              class='soc-lb-nav soc-lb-next'
              id='soc-lb-next'
              aria-label='Next photo'
              hidden
              onclick={onLightboxNextClick}
            >
              <Icon
                name='caret-right'
                size={18}
              />
            </button>
          </div>
          <div class='soc-lb-foot'>
            <p
              class='soc-lb-caption'
              id='soc-lb-caption'
            />
            <p
              class='soc-lb-alt'
              id='soc-lb-alt'
            />
          </div>
        </div>
      </dialog>
    </div>
  )
}

export default SocialView
