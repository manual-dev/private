import { Icon } from '#ui'
import { CURRENT_USER_ID, MEMBERS } from '../data.ts'
import type { SocialMember, SocialPost } from '../data.ts'
import {
  extractInlineTags,
  MemberAvatar,
  renderRichText
} from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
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
    <div class={layoutClass} data-post-media={post.id}>
      {photos.map((photo, index) => (
        <div class={css.photoFrame}>
          <button
            type='button'
            class={parentCss.photoBtn}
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
            <img src={photo.src} alt={photo.alt} loading='lazy' />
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
          <Icon name='code' size={13} />
          <span>{post.code.filename}</span>
        </span>
        <button
          type='button'
          class={css.codeCopy}
          data-copy-code=''
        >
          <Icon name='copy' size={13} />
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
    <div class={parentCss.poll} data-poll={post.id} data-has-vote='false'>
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
              class={parentCss.pollOpt}
              data-poll-opt={option.id}
              data-base-votes={String(option.votes)}
              style={`--poll-pct:${pct}%`}
            >
              <span class={parentCss.pollFill} aria-hidden='true' />
              <span class={css.pollLabel}>{option.label}</span>
              <span class={parentCss.pollPct} data-poll-pct=''>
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
          <MemberAvatar member={quotedAuthor} size='xs' />
          <strong class={css.quoteName}>{quotedAuthor.name}</strong>
          <span class={css.quoteHandle}>{quotedAuthor.handle}</span>
        </button>
        <span class={parentCss.dot}>·</span>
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
    <a href={post.link.href} class={css.linkCard}>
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
          <Icon name='arrow-up-right' size={12} />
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
        class={parentCss.act}
        data-action='reply-toggle'
        aria-expanded='false'
        aria-label={`Replies (${post.replies.length})`}
      >
        <Icon name='chat-circle' size={16} />
        <span data-count='reply'>{String(post.replies.length)}</span>
      </button>

      <div class={css.repostWrap}>
        <button
          type='button'
          class={
            post.defaultReposted
              ? `${parentCss.act} ${parentCss.reposted}`
              : parentCss.act
          }
          data-action='repost-menu'
          aria-expanded='false'
          aria-haspopup='menu'
          aria-label='Repost or quote'
        >
          <Icon name='repeat' size={16} />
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
            <Icon name='repeat' size={14} />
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
            <Icon name='quotes' size={14} />
            <span>Quote post</span>
          </button>
        </div>
      </div>

      <button
        type='button'
        class={
          post.defaultLiked ? `${parentCss.act} ${parentCss.liked}` : parentCss.act
        }
        data-action='like'
        aria-pressed={post.defaultLiked ? 'true' : 'false'}
        aria-label='Like'
      >
        <Icon name='heart' size={16} />
        <span data-count='like'>{String(post.likes)}</span>
      </button>

      <button
        type='button'
        class={
          post.defaultSaved ? `${parentCss.act} ${parentCss.saved}` : parentCss.act
        }
        data-action='save'
        aria-pressed={post.defaultSaved ? 'true' : 'false'}
        aria-label='Bookmark post'
      >
        <Icon name='bookmark-simple' size={16} />
      </button>

      <button
        type='button'
        class={`${parentCss.act} ${css.actShare}`}
        data-action='share'
        aria-label='Copy link to post'
      >
        <Icon name='share-network' size={16} />
      </button>
    </footer>
  )
}

export function PostEntry({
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
  const hasThread = Boolean(
    post.threadNotes && post.threadNotes.length > 0
  )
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
      class={parentCss.post}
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
          <Icon name='push-pin-simple' size={12} />
          <span>Pinned note</span>
        </div>
      ) : null}

      {post.repostedBy ? (
        <div class={css.eyebrow}>
          <Icon name='repeat' size={12} />
          <span>Reposted by {post.repostedBy}</span>
        </div>
      ) : null}

      <div class={css.postRow}>
        <div class={parentCss.spine}>
          <button
            type='button'
            class={css.authorAv}
            data-open-profile={post.authorId}
            aria-label={`View ${author.name}'s profile`}
          >
            <MemberAvatar member={author} size='md' showOnline />
          </button>
          {hasThread ? (
            <span class={parentCss.spineLine} aria-hidden='true' />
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
            <span class={parentCss.handle}>{author.handle}</span>
            <span class={parentCss.dot}>·</span>
            <span class={parentCss.time}>{post.time}</span>
          </header>

          <p class={css.postText}>{renderRichText(post.text)}</p>

          <PostMedia post={post} authorName={author.name} />
          <PostSwatches post={post} />
          <PostCode post={post} />
          <PostPoll post={post} />
          <PostQuote post={post} />
          <PostLink post={post} />

          {!hasThread ? (
            <PostActions post={post} author={author} />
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
                <div class={parentCss.spine}>
                  <button
                    type='button'
                    class={css.authorAv}
                    data-open-profile={post.authorId}
                    aria-label={`View ${author.name}'s profile`}
                  >
                    <MemberAvatar member={author} size='sm' />
                  </button>
                  {!isLast ? (
                    <span class={parentCss.spineLine} aria-hidden='true' />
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
                      {String(idx + 2)}/
                      {String(post.threadNotes!.length + 1)}
                    </span>
                    <span class={parentCss.dot}>·</span>
                    <span class={parentCss.time}>{note.time}</span>
                  </header>
                  <p class={css.postText}>
                    {renderRichText(note.text)}
                  </p>
                  {isLast ? (
                    <PostActions post={post} author={author} />
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      <section class={css.replies} data-replies-drawer='' hidden>
        <div class={css.replyList} data-reply-list=''>
          {post.replies.map((reply) => {
            const replyAuthor = MEMBERS[reply.authorId]
            if (!replyAuthor) {
              return null
            }

            return (
              <div class={parentCss.reply} data-reply-id={reply.id}>
                <div class={parentCss.replySpine}>
                  <button
                    type='button'
                    class={css.authorAv}
                    data-open-profile={reply.authorId}
                    aria-label={`View ${replyAuthor.name}'s profile`}
                  >
                    <MemberAvatar member={replyAuthor} size='sm' />
                  </button>
                  <span class={parentCss.spineLine} aria-hidden='true' />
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
                    <span class={parentCss.handle}>
                      {replyAuthor.handle}
                    </span>
                    <span class={parentCss.dot}>·</span>
                    <span class={parentCss.time}>{reply.time}</span>
                  </div>
                  <p class={css.replyText}>
                    {renderRichText(reply.text)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <form class={css.replyForm} data-reply-form=''>
          <MemberAvatar member={MEMBERS[CURRENT_USER_ID]} size='sm' />
          <input
            type='text'
            class={css.replyInput}
            placeholder={`Reply to ${author.handle}…`}
            aria-label={`Reply to ${author.name}`}
            maxlength={240}
          />
          <button type='submit' class={parentCss.replySubmit}>
            Reply
          </button>
        </form>
      </section>
    </article>
  )
}

export function MediaGridTile({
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
      class={parentCss.gridTile}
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
      <img src={photo.src} alt={photo.alt} loading='lazy' />
      <span class={parentCss.gridOverlay}>
        <strong>{authorName}</strong>
        {photo.meta ? <span>{photo.meta}</span> : null}
      </span>
    </button>
  )
}
