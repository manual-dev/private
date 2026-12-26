import { MEMBER_LIST } from './data.ts'
import type { SocialMember, SocialPost } from './data.ts'
import * as css from './style.css'

const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g

export function findMemberByHandle(
  handle: string
): SocialMember | undefined {
  const lower = handle.toLowerCase()
  return MEMBER_LIST.find((m) => m.handle.toLowerCase() === lower)
}

export function extractInlineTags(post: SocialPost): string[] {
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

export function renderRichText(text: string): unknown[] {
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

export function MemberAvatar({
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
  const classes = [
    css.avatar,
    sizeClass,
    member.illustrated ? css.illus : ''
  ]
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
        <span class={css.onlineDot} aria-hidden='true' />
      ) : null}
    </span>
  )
}
