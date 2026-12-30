import { Avatar } from '#ui'
import * as css from './style.css'

const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const LEADING_AT_RE = /^@/

export interface QuoteAuthor {
  id: string
  name: string
  handle: string
  avatar: string
  illustrated?: boolean
}

export interface QuoteData {
  postId?: string
  authorId: string
  time: string
  text: string
}

function profileHref(handle: string): string {
  return `/social/profile/${encodeURIComponent(handle.replace(LEADING_AT_RE, ''))}`
}

function renderTokens(
  text: string,
  members: QuoteAuthor[]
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

export function QuoteCard({
  quote,
  quotedAuthor,
  memberList
}: {
  quote?: QuoteData
  quotedAuthor?: QuoteAuthor
  memberList: QuoteAuthor[]
}) {
  if (!quote || !quotedAuthor) {
    return null
  }

  return (
    <blockquote class={css.quote}>
      <div class={css.quoteHead}>
        <a
          href={profileHref(quotedAuthor.handle)}
          class={css.quoteAuthor}
          data-open-profile={quotedAuthor.id}
        >
          <span class={css.avWrap}>
            <Avatar
              src={quotedAuthor.avatar}
              alt={quotedAuthor.name}
              class={css.memberPortrait}
              data-illus={quotedAuthor.illustrated ? 'true' : 'false'}
              loading='lazy'
            />
          </span>
          <strong class={css.quoteName}>{quotedAuthor.name}</strong>
          <span class={css.quoteHandle}>{quotedAuthor.handle}</span>
        </a>
        <span class={css.dot}>·</span>
        <span class={css.quoteTime}>{quote.time}</span>
      </div>
      <p class={css.quoteText}>
        {renderTokens(quote.text, memberList)}
      </p>
    </blockquote>
  )
}
