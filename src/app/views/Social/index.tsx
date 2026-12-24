import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  ACTIVE_MEMBER_IDS,
  COMPOSER_PHOTO_PRESETS,
  COMPOSER_TAGS,
  CURRENT_USER_ID,
  MEMBERS,
  SOCIAL_POSTS,
  SUGGESTED_FOLLOW_IDS,
  TRENDING_TOPICS
} from './data.ts'

import type { SocialMember, SocialPost } from './data.ts'

export const route = '/social'

const MAX_POST_LENGTH = 280
const RING_RADIUS = 9
const RING_CIRCUMFERENCE = Number(
  (2 * Math.PI * RING_RADIUS).toFixed(2)
)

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
        <button
          type='button'
          class='soc-photo-btn'
          data-lightbox-open=''
          data-post-id={post.id}
          data-photo-index={String(index)}
          data-src={photo.src}
          data-caption={photo.caption}
          data-meta={photo.meta ?? ''}
          data-author={authorName}
          aria-label={`View photo: ${photo.caption}`}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            loading='lazy'
          />
          {photos.length === 1 && photo.meta ? (
            <span class='soc-photo-meta'>{photo.meta}</span>
          ) : null}
        </button>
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
      aria-label='Featured theme swatches'
    >
      {post.swatches.map((swatch) => (
        <div
          class='soc-swatch'
          style={`--sw-bg:${swatch.bg};--sw-surface:${swatch.surface};--sw-accent:${swatch.accent};--sw-ink:${swatch.ink}`}
        >
          <span class='soc-swatch-chip'>
            <span class='soc-swatch-bar' />
            <span class='soc-swatch-dot' />
          </span>
          <span class='soc-swatch-name'>{swatch.name}</span>
        </div>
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
        <MemberAvatar
          member={quotedAuthor}
          size='xs'
        />
        <strong class='soc-quote-name'>{quotedAuthor.name}</strong>
        <span class='soc-quote-handle'>{quotedAuthor.handle}</span>
        <span class='soc-dot'>·</span>
        <span class='soc-quote-time'>{post.quote.time}</span>
      </div>
      <p class='soc-quote-text'>{post.quote.text}</p>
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

function PostCard({ post }: { post: SocialPost }) {
  const author = MEMBERS[post.authorId]
  if (!author) {
    return null
  }

  const hasMedia = Boolean(post.photos && post.photos.length > 0)
  const searchText = [
    author.name,
    author.handle,
    post.text,
    post.tags.join(' '),
    post.link?.title ?? '',
    post.code?.filename ?? ''
  ]
    .join(' ')
    .toLowerCase()

  return (
    <article
      class='soc-post'
      data-post-id={post.id}
      data-author-id={post.authorId}
      data-tags={post.tags.join(',')}
      data-has-media={hasMedia ? 'true' : 'false'}
      data-following={author.following ? 'true' : 'false'}
      data-saved={post.defaultSaved ? 'true' : 'false'}
      data-liked={post.defaultLiked ? 'true' : 'false'}
      data-reposted={post.defaultReposted ? 'true' : 'false'}
      data-search={searchText}
    >
      {post.repostedBy ? (
        <div class='soc-repost-eyebrow'>
          <Icon
            name='repeat'
            size={13}
          />
          <span>Reposted by {post.repostedBy}</span>
        </div>
      ) : null}

      <div class='soc-post-row'>
        <button
          type='button'
          class='soc-author-av'
          data-filter-author={post.authorId}
          aria-label={`Filter posts by ${author.name}`}
        >
          <MemberAvatar
            member={author}
            size='md'
            showOnline
          />
        </button>

        <div class='soc-post-main'>
          <header class='soc-post-head'>
            <div class='soc-post-byline'>
              <button
                type='button'
                class='soc-author-name'
                data-filter-author={post.authorId}
              >
                {author.name}
              </button>
              {author.role && author.role !== 'You' ? (
                <span class='soc-role'>{author.role}</span>
              ) : null}
              <span class='soc-handle'>{author.handle}</span>
              <span class='soc-dot'>·</span>
              <span class='soc-time'>{post.time}</span>
            </div>
          </header>

          <p class='soc-post-text'>{post.text}</p>

          <PostMedia
            post={post}
            authorName={author.name}
          />
          <PostSwatches post={post} />
          <PostCode post={post} />
          <PostPoll post={post} />
          <PostQuote post={post} />
          <PostLink post={post} />

          {post.tags.length > 0 ? (
            <div class='soc-post-tags'>
              {post.tags.map((tag) => (
                <button
                  type='button'
                  class='soc-tag'
                  data-filter-tag={tag}
                >
                  #{tag}
                </button>
              ))}
            </div>
          ) : null}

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

            <button
              type='button'
              class={
                post.defaultReposted
                  ? 'soc-act is-reposted'
                  : 'soc-act'
              }
              data-action='repost'
              aria-pressed={post.defaultReposted ? 'true' : 'false'}
              aria-label='Repost'
            >
              <Icon
                name='repeat'
                size={16}
              />
              <span data-count='repost'>{String(post.reposts)}</span>
            </button>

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
              aria-label='Save post'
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
              aria-label='Copy post link'
            >
              <Icon
                name='share-network'
                size={16}
              />
            </button>
          </footer>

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
                    <MemberAvatar
                      member={replyAuthor}
                      size='sm'
                    />
                    <div class='soc-reply-body'>
                      <div class='soc-reply-head'>
                        <strong>{replyAuthor.name}</strong>
                        <span class='soc-handle'>
                          {replyAuthor.handle}
                        </span>
                        <span class='soc-dot'>·</span>
                        <span class='soc-time'>{reply.time}</span>
                      </div>
                      <p class='soc-reply-text'>{reply.text}</p>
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
        </div>
      </div>
    </article>
  )
}

export function SocialView() {
  const currentUser = MEMBERS[CURRENT_USER_ID]
  const totalReplies = SOCIAL_POSTS.reduce(
    (sum, post) => sum + post.replies.length,
    0
  )
  const totalMedia = SOCIAL_POSTS.reduce(
    (sum, post) => sum + (post.photos?.length ?? 0),
    0
  )

  return (
    <div
      class='social'
      id='social-root'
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
                <span>5 active</span>
              </span>
            </div>

            <div
              class='soc-tabs'
              role='tablist'
              aria-label='Feed view'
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
              >
                For You
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='following'
              >
                Following
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='media'
              >
                Media
              </button>
              <button
                type='button'
                role='tab'
                class='soc-tab'
                aria-selected='false'
                data-tab='saved'
              >
                Saved
              </button>
            </div>

            <div class='soc-topbar-right'>
              <button
                type='button'
                class='soc-compose-btn'
                data-focus-composer=''
              >
                <Icon
                  name='pencil-simple'
                  size={14}
                />
                <span>Post</span>
              </button>

              <button
                type='button'
                class='soc-icon-btn soc-mobile-discover'
                data-window-open='aside'
                aria-label='Open discovery panel'
                title='Discover'
              >
                <Icon
                  name='compass'
                  size={17}
                />
              </button>

              <button
                type='button'
                class='soc-icon-btn soc-desktop-aside'
                data-window-toggle='aside'
                aria-label='Toggle discovery panel'
                title='Toggle panel'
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
            <span class='soc-aside-title'>Discover</span>
            <button
              type='button'
              class='soc-icon-btn soc-aside-close'
              data-window-close=''
              aria-label='Close discovery panel'
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </div>
        }
        aside={
          <div class='soc-aside'>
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
                placeholder='Search posts, people, #tags'
                aria-label='Search social feed'
              />
              <kbd class='soc-search-kbd'>/</kbd>
            </div>

            <section class='soc-panel'>
              <div class='soc-panel-head'>
                <h2>Studio</h2>
                <span class='soc-panel-meta'>5 online</span>
              </div>
              <div class='soc-active-strip'>
                {ACTIVE_MEMBER_IDS.map((id) => {
                  const member = MEMBERS[id]
                  if (!member) {
                    return null
                  }

                  return (
                    <button
                      type='button'
                      class='soc-active-btn'
                      data-filter-author={id}
                      title={`${member.name} (${member.handle})`}
                      aria-label={`Filter posts by ${member.name}`}
                    >
                      <MemberAvatar
                        member={member}
                        size='md'
                        showOnline
                      />
                      <span class='soc-active-first'>
                        {member.name.split(' ')[0]}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section class='soc-panel'>
              <div class='soc-panel-head'>
                <h2>Trending</h2>
                <span class='soc-panel-meta'>24h</span>
              </div>
              <div class='soc-topics'>
                {TRENDING_TOPICS.map((topic) => (
                  <button
                    type='button'
                    class='soc-topic-row'
                    data-filter-tag={topic.tag}
                  >
                    <span class='soc-topic-main'>
                      <span class='soc-topic-cat'>{topic.category}</span>
                      <strong class='soc-topic-name'>#{topic.tag}</strong>
                    </span>
                    <span class='soc-topic-count'>
                      {String(topic.posts)}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section class='soc-panel'>
              <div class='soc-panel-head'>
                <h2>Who to follow</h2>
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
                        data-filter-author={id}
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
                      >
                        {member.following ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>

            <div class='soc-stats'>
              <div class='soc-stat'>
                <strong id='soc-stat-posts'>
                  {String(SOCIAL_POSTS.length)}
                </strong>
                <span>Posts</span>
              </div>
              <div class='soc-stat'>
                <strong id='soc-stat-replies'>
                  {String(totalReplies)}
                </strong>
                <span>Replies</span>
              </div>
              <div class='soc-stat'>
                <strong>{String(totalMedia)}</strong>
                <span>Frames</span>
              </div>
            </div>
          </div>
        }
      >
        <div class='soc-stream-wrap'>
          <div class='soc-stream'>
            <form
              class='soc-composer'
              id='soc-composer'
            >
              <MemberAvatar
                member={currentUser}
                size='md'
                showOnline
              />
              <div class='soc-composer-main'>
                <textarea
                  id='soc-composer-input'
                  class='soc-composer-input'
                  rows={2}
                  maxlength={MAX_POST_LENGTH}
                  placeholder='Share a note, frame, or snippet with the studio…'
                  aria-label='Compose a new post'
                />

                <div
                  class='soc-composer-preview'
                  id='soc-composer-preview'
                  hidden
                >
                  <img
                    id='soc-preview-img'
                    alt=''
                  />
                  <button
                    type='button'
                    class='soc-preview-remove'
                    id='soc-preview-remove'
                    aria-label='Remove attached photo'
                  >
                    <Icon
                      name='x'
                      size={13}
                    />
                  </button>
                </div>

                <div
                  class='soc-composer-picker'
                  id='soc-photo-picker'
                  hidden
                >
                  {COMPOSER_PHOTO_PRESETS.map((preset) => (
                    <button
                      type='button'
                      class='soc-preset-btn'
                      data-preset-src={preset.src}
                      data-preset-alt={preset.alt}
                      data-preset-caption={preset.caption}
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

                <div
                  class='soc-composer-tags'
                  id='soc-composer-tags'
                  hidden
                >
                  {COMPOSER_TAGS.map((tag) => (
                    <button
                      type='button'
                      class='soc-tag-pick'
                      data-compose-tag={tag}
                      aria-pressed='false'
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <div class='soc-composer-foot'>
                  <div class='soc-composer-tools'>
                    <button
                      type='button'
                      class='soc-icon-btn'
                      data-toggle-picker='photo'
                      aria-label='Attach photo'
                      title='Attach photo'
                    >
                      <Icon
                        name='image'
                        size={17}
                      />
                    </button>
                    <button
                      type='button'
                      class='soc-icon-btn'
                      data-toggle-picker='tags'
                      aria-label='Add topic tags'
                      title='Add topic tags'
                    >
                      <Icon
                        name='hash'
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
                        width='22'
                        height='22'
                        viewBox='0 0 22 22'
                        aria-hidden='true'
                      >
                        <circle
                          cx='11'
                          cy='11'
                          r={String(RING_RADIUS)}
                          fill='none'
                          stroke='var(--line-strong)'
                          stroke-width='2'
                        />
                        <circle
                          id='soc-char-ring'
                          cx='11'
                          cy='11'
                          r={String(RING_RADIUS)}
                          fill='none'
                          stroke='var(--accent)'
                          stroke-width='2'
                          stroke-linecap='round'
                          stroke-dasharray={String(RING_CIRCUMFERENCE)}
                          stroke-dashoffset={String(RING_CIRCUMFERENCE)}
                          transform='rotate(-90 11 11)'
                        />
                      </svg>
                      <span
                        class='soc-char-num'
                        id='soc-char-num'
                      >
                        {String(MAX_POST_LENGTH)}
                      </span>
                    </span>

                    <button
                      type='submit'
                      class='soc-post-submit'
                      id='soc-post-submit'
                      disabled
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </form>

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
              >
                Clear
              </button>
            </div>

            <div
              class='soc-feed'
              id='soc-feed'
            >
              {SOCIAL_POSTS.map((post) => (
                <PostCard post={post} />
              ))}
            </div>

            <div
              class='soc-empty'
              id='soc-empty'
              hidden
            >
              <Icon
                name='tray'
                size={28}
              />
              <p id='soc-empty-text'>No posts match this view yet.</p>
              <button
                type='button'
                class='soc-empty-btn'
                id='soc-empty-reset'
              >
                Show For You
              </button>
            </div>
          </div>
        </div>
      </Window>

      <dialog
        class='soc-lightbox'
        id='soc-lightbox'
        aria-label='Image preview'
      >
        <div class='soc-lb-inner'>
          <div class='soc-lb-bar'>
            <div class='soc-lb-credit'>
              <strong id='soc-lb-author' />
              <span id='soc-lb-meta' />
            </div>
            <button
              type='button'
              class='soc-icon-btn'
              id='soc-lb-close'
              aria-label='Close image preview'
            >
              <Icon
                name='x'
                size={18}
              />
            </button>
          </div>
          <div class='soc-lb-stage'>
            <button
              type='button'
              class='soc-lb-nav soc-lb-prev'
              id='soc-lb-prev'
              aria-label='Previous photo'
              hidden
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
            >
              <Icon
                name='caret-right'
                size={18}
              />
            </button>
          </div>
          <p
            class='soc-lb-caption'
            id='soc-lb-caption'
          />
        </div>
      </dialog>
    </div>
  )
}

export default SocialView
