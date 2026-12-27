import { Icon } from '#ui'
import * as css from './style.css'
import * as socialData from '../data.ts'
import { socialPostHref, socialProfileHref } from '../query.ts'
import {
  extractInlineTags,
  MemberAvatar,
  renderRichText
} from '../shared.tsx'

import type { SocialMember, SocialPost } from '../data.ts'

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

  const layout =
    photos.length >= 3
      ? 'mosaic'
      : photos.length === 2
        ? 'duo'
        : 'single'

  return (
    <div class={css.media} data-layout={layout} data-post-media={post.id}>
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
    <div class={css.poll} data-poll={post.id} data-has-vote='false'>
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
              <span class={css.pollFill} aria-hidden='true' />
              <span class={css.pollLabel}>{option.label}</span>
              <span class={css.pollPct} data-poll-pct=''>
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

  const quotedAuthor = socialData.MEMBERS[post.quote.authorId]
  if (!quotedAuthor) {
    return null
  }

  return (
    <blockquote class={css.quote}>
      <div class={css.quoteHead}>
        <a
          href={socialProfileHref(quotedAuthor.handle)}
          class={css.quoteAuthor}
          data-open-profile={quotedAuthor.id}
        >
          <MemberAvatar member={quotedAuthor} size='xs' />
          <strong class={css.quoteName}>{quotedAuthor.name}</strong>
          <span class={css.quoteHandle}>{quotedAuthor.handle}</span>
        </a>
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
  author,
  defaultRepliesOpen = false
}: {
  post: SocialPost
  author: SocialMember
  defaultRepliesOpen?: boolean
}) {
  return (
    <footer class={css.actions}>
      <button
        type='button'
        class={css.act}
        data-action='reply-toggle'
        aria-expanded={defaultRepliesOpen ? 'true' : 'false'}
        aria-label={`Replies (${post.replies.length})`}
      >
        <Icon name='chat-circle' size={16} />
        <span data-count='reply'>{String(post.replies.length)}</span>
      </button>

      <div class={css.repostWrap}>
        <button
          type='button'
          class={css.act}
          data-reposted={post.defaultReposted ? 'true' : 'false'}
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
        class={css.act}
        data-liked={post.defaultLiked ? 'true' : 'false'}
        data-action='like'
        aria-pressed={post.defaultLiked ? 'true' : 'false'}
        aria-label='Like'
      >
        <Icon name='heart' size={16} />
        <span data-count='like'>{String(post.likes)}</span>
      </button>

      <button
        type='button'
        class={css.act}
        data-saved={post.defaultSaved ? 'true' : 'false'}
        data-action='save'
        aria-pressed={post.defaultSaved ? 'true' : 'false'}
        aria-label='Bookmark post'
      >
        <Icon name='bookmark-simple' size={16} />
      </button>

      <button
        type='button'
        class={css.act}
        data-variant='share'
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
  isArrival = false,
  defaultRepliesOpen = false
}: {
  post: SocialPost
  isArrival?: boolean
  defaultRepliesOpen?: boolean
}) {
  const author = socialData.MEMBERS[post.authorId]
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
      class={css.post}
      data-soc-post=''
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
        <div class={css.spine}>
          <a
            href={socialProfileHref(author.handle)}
            class={css.authorAv}
            data-open-profile={post.authorId}
            aria-label={`View ${author.name}'s profile`}
          >
            <MemberAvatar member={author} size='md' showOnline />
          </a>
          {hasThread ? (
            <span class={css.spineLine} aria-hidden='true' />
          ) : null}
        </div>

        <div class={css.postMain}>
          <header class={css.postHead}>
            <a
              href={socialProfileHref(author.handle)}
              class={css.authorName}
              data-open-profile={post.authorId}
            >
              {author.name}
            </a>
            <span class={css.handle}>{author.handle}</span>
            <span class={css.dot}>·</span>
            <a href={socialPostHref(post.id)} class={css.time}>
              {post.time}
            </a>
          </header>

          <p class={css.postText}>{renderRichText(post.text)}</p>

          <PostMedia post={post} authorName={author.name} />
          <PostSwatches post={post} />
          <PostCode post={post} />
          <PostPoll post={post} />
          <PostQuote post={post} />
          <PostLink post={post} />

          {!hasThread ? (
            <PostActions
              post={post}
              author={author}
              defaultRepliesOpen={defaultRepliesOpen}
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
                class={css.postRow}
                data-part='thread'
                data-thread-note={note.id}
              >
                <div class={css.spine}>
                  <a
                    href={socialProfileHref(author.handle)}
                    class={css.authorAv}
                    data-open-profile={post.authorId}
                    aria-label={`View ${author.name}'s profile`}
                  >
                    <MemberAvatar member={author} size='sm' />
                  </a>
                  {!isLast ? (
                    <span class={css.spineLine} aria-hidden='true' />
                  ) : null}
                </div>
                <div class={css.postMain}>
                  <header class={css.postHead}>
                    <a
                      href={socialProfileHref(author.handle)}
                      class={css.authorName}
                      data-open-profile={post.authorId}
                    >
                      {author.name}
                    </a>
                    <span class={css.threadIndex}>
                      {String(idx + 2)}/
                      {String(post.threadNotes!.length + 1)}
                    </span>
                    <span class={css.dot}>·</span>
                    <a href={socialPostHref(post.id)} class={css.time}>
                      {note.time}
                    </a>
                  </header>
                  <p class={css.postText}>
                    {renderRichText(note.text)}
                  </p>
                  {isLast ? (
                    <PostActions
                      post={post}
                      author={author}
                      defaultRepliesOpen={defaultRepliesOpen}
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
        hidden={!defaultRepliesOpen}
      >
        <div class={css.replyList} data-reply-list=''>
          {post.replies.map((reply) => {
            const replyAuthor = socialData.MEMBERS[reply.authorId]
            if (!replyAuthor) {
              return null
            }

            return (
              <div class={css.reply} data-reply-id={reply.id}>
                <div class={css.replySpine}>
                  <a
                    href={socialProfileHref(replyAuthor.handle)}
                    class={css.authorAv}
                    data-open-profile={reply.authorId}
                    aria-label={`View ${replyAuthor.name}'s profile`}
                  >
                    <MemberAvatar member={replyAuthor} size='sm' />
                  </a>
                  <span class={css.spineLine} aria-hidden='true' />
                </div>
                <div class={css.replyBody}>
                  <div class={css.replyHead}>
                    <a
                      href={socialProfileHref(replyAuthor.handle)}
                      class={css.authorName}
                      data-open-profile={reply.authorId}
                    >
                      {replyAuthor.name}
                    </a>
                    <span class={css.handle}>
                      {replyAuthor.handle}
                    </span>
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

        <form class={css.replyForm} data-reply-form=''>
          <MemberAvatar member={socialData.MEMBERS[socialData.CURRENT_USER_ID]} size='sm' />
          <input
            type='text'
            class={css.replyInput}
            placeholder={`Reply to ${author.handle}…`}
            aria-label={`Reply to ${author.name}`}
            maxlength={240}
          />
          <button type='submit' class={css.replySubmit}>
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
      <img src={photo.src} alt={photo.alt} loading='lazy' />
      <span class={css.gridOverlay}>
        <strong>{authorName}</strong>
        {photo.meta ? <span>{photo.meta}</span> : null}
      </span>
    </button>
  )
}
