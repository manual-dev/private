import { Avatar, Icon } from '#ui'
import { ActionBar } from './ActionBar/index.tsx'
import { CodeSnippet } from './CodeSnippet/index.tsx'
import { LinkCard } from './LinkCard/index.tsx'
import { MediaGrid, MediaGridTile } from './MediaGrid/index.tsx'
import { PollCard } from './PollCard/index.tsx'
import { QuoteCard } from './QuoteCard/index.tsx'
import { ReplyDrawer } from './ReplyDrawer/index.tsx'
import { SwatchCard } from './SwatchCard/index.tsx'
import * as css from './style.css'

import type { CodeBlock } from './CodeSnippet/index.tsx'
import type { LinkCardData } from './LinkCard/index.tsx'
import type { MediaPhoto } from './MediaGrid/index.tsx'
import type { PostPollData } from './PollCard/index.tsx'
import type { QuoteData } from './QuoteCard/index.tsx'
import type { ReplyItem } from './ReplyDrawer/index.tsx'
import type { PostSwatch } from './SwatchCard/index.tsx'

export { MediaGridTile }

export interface PostMember {
  id: string
  name: string
  handle: string
  avatar: string
  online?: boolean
  illustrated?: boolean
  following: boolean
}

export interface PostThreadNote {
  id: string
  time: string
  text: string
}

export interface PostItem {
  id: string
  authorId: string
  time: string
  text: string
  likes: number
  reposts: number
  repostedBy?: string
  pinned?: boolean
  defaultLiked?: boolean
  defaultReposted?: boolean
  defaultSaved?: boolean
  photos?: MediaPhoto[]
  poll?: PostPollData
  quote?: QuoteData
  link?: LinkCardData
  code?: CodeBlock
  swatches?: PostSwatch[]
  threadNotes?: PostThreadNote[]
  replies: ReplyItem[]
}

const CURRENT_USER_ID = 'nina'
const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g
const LEADING_AT_RE = /^@/

function profileHref(handle: string): string {
  return `/social/profile/${encodeURIComponent(handle.replace(LEADING_AT_RE, ''))}`
}

function postHref(id: string): string {
  return `/social/post/${encodeURIComponent(id)}`
}

function extractTags(post: PostItem): string[] {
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

function renderRichText(
  text: string,
  members: PostMember[]
): unknown[] {
  return text.split(TOKEN_SPLIT_RE).map((part) => {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1).toLowerCase()
      return (
        <a
          href={`/social?topic=${encodeURIComponent(tag)}`}
          class={css.inlineToken}
          data-filter-tag={tag}
        >
          {part}
        </a>
      )
    }
    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const member = members.find(
        (m) => m.handle.toLowerCase() === lower
      )
      if (member) {
        return (
          <a
            href={profileHref(member.handle)}
            class={css.inlineToken}
            data-kind='mention'
            data-open-profile={member.id}
          >
            {part}
          </a>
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
  member: PostMember
  size?: 'sm' | 'md'
  showOnline?: boolean
}) {
  return (
    <span class={css.avWrap}>
      <Avatar
        src={member.avatar}
        alt={member.name}
        class={css.memberPortrait}
        data-size={size}
        data-illus={member.illustrated ? 'true' : 'false'}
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

export function PostEntry({
  post,
  membersById,
  memberList,
  isArrival = false,
  defaultRepliesOpen = false
}: {
  post: PostItem
  membersById: Record<string, PostMember>
  memberList: PostMember[]
  isArrival?: boolean
  defaultRepliesOpen?: boolean
}) {
  const author = membersById[post.authorId]
  if (!author) {
    return null
  }

  const tags = extractTags(post)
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
  const currentUser =
    membersById[CURRENT_USER_ID] ?? memberList[0] ?? author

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
          <a
            href={profileHref(author.handle)}
            class={css.authorAv}
            data-open-profile={post.authorId}
            aria-label={`View ${author.name}'s profile`}
          >
            <MemberAvatar
              member={author}
              size='md'
              showOnline
            />
          </a>
          {hasThread ? (
            <span
              class={css.spineLine}
              aria-hidden='true'
            />
          ) : null}
        </div>

        <div class={css.postMain}>
          <header class={css.postHead}>
            <a
              href={profileHref(author.handle)}
              class={css.authorName}
              data-open-profile={post.authorId}
            >
              {author.name}
            </a>
            <span class={css.handle}>{author.handle}</span>
            <span class={css.dot}>·</span>
            <a
              href={postHref(post.id)}
              class={css.time}
            >
              {post.time}
            </a>
          </header>

          <p class={css.postText}>
            {renderRichText(post.text, memberList)}
          </p>

          <MediaGrid
            postId={post.id}
            photos={post.photos}
            authorName={author.name}
          />
          <SwatchCard swatches={post.swatches} />
          <CodeSnippet code={post.code} />
          <PollCard
            postId={post.id}
            poll={post.poll}
          />
          <QuoteCard
            quote={post.quote}
            quotedAuthor={
              post.quote
                ? membersById[post.quote.authorId]
                : undefined
            }
            memberList={memberList}
          />
          <LinkCard link={post.link} />

          {!hasThread ? (
            <ActionBar
              postId={post.id}
              replyCount={post.replies.length}
              reposts={post.reposts}
              likes={post.likes}
              defaultLiked={post.defaultLiked}
              defaultReposted={post.defaultReposted}
              defaultSaved={post.defaultSaved}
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
                    href={profileHref(author.handle)}
                    class={css.authorAv}
                    data-open-profile={post.authorId}
                    aria-label={`View ${author.name}'s profile`}
                  >
                    <MemberAvatar
                      member={author}
                      size='sm'
                    />
                  </a>
                  {!isLast ? (
                    <span
                      class={css.spineLine}
                      aria-hidden='true'
                    />
                  ) : null}
                </div>
                <div class={css.postMain}>
                  <header class={css.postHead}>
                    <a
                      href={profileHref(author.handle)}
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
                    <a
                      href={postHref(post.id)}
                      class={css.time}
                    >
                      {note.time}
                    </a>
                  </header>
                  <p class={css.postText}>
                    {renderRichText(note.text, memberList)}
                  </p>
                  {isLast ? (
                    <ActionBar
                      postId={post.id}
                      replyCount={post.replies.length}
                      reposts={post.reposts}
                      likes={post.likes}
                      defaultLiked={post.defaultLiked}
                      defaultReposted={post.defaultReposted}
                      defaultSaved={post.defaultSaved}
                      defaultRepliesOpen={defaultRepliesOpen}
                    />
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      <ReplyDrawer
        postId={post.id}
        authorName={author.name}
        authorHandle={author.handle}
        replies={post.replies}
        membersById={membersById}
        memberList={memberList}
        currentUser={currentUser}
        open={defaultRepliesOpen}
      />
    </article>
  )
}
