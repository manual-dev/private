import { MEMBERS } from './ContextPane/data.ts'
import { buildForumHref } from './query.ts'
import * as css from './style.css'
import { CHANNELS } from './ThreadList/data.ts'
import { INITIAL_THREADS } from './threads.ts'

import type { ForumQueryState } from './query.ts'
import type {
  ForumMember,
  ForumReply,
  ForumThread,
  ForumThreadKind
} from './types.ts'

const INLINE_FORMAT_RE = /(\*\*[^*]+\*\*|`[^`]+`|#[0-9]{4}|@[a-zA-Z0-9_]+)/g

export function countReplies(replies: ForumReply[]): number {
  let total = 0

  for (const reply of replies) {
    total += 1

    if (reply.children?.length) {
      total += countReplies(reply.children)
    }
  }

  return total
}

export function collectParticipants(thread: ForumThread): {
  member: ForumMember
  count: number
}[] {
  const counts = new Map<string, number>()

  counts.set(thread.authorId, 1)

  const stack = [...thread.replies]

  while (stack.length) {
    const item = stack.pop()

    if (!item) {
      continue
    }

    counts.set(item.authorId, (counts.get(item.authorId) ?? 0) + 1)

    if (item.children) {
      for (const child of item.children) {
        stack.push(child)
      }
    }
  }

  const out: { member: ForumMember; count: number }[] = []

  for (const [id, count] of counts.entries()) {
    const member = MEMBERS[id]

    if (member) {
      out.push({ member, count })
    }
  }

  return out.sort((a, b) => b.count - a.count)
}

export function findSolution(
  replies: ForumReply[]
): ForumReply | undefined {
  for (const reply of replies) {
    if (reply.isSolution) {
      return reply
    }

    if (reply.children?.length) {
      const nested = findSolution(reply.children)

      if (nested) {
        return nested
      }
    }
  }

  return undefined
}

export function getKindIcon(kind: ForumThreadKind): string {
  if (kind === 'question') {
    return 'question'
  }

  if (kind === 'rfc') {
    return 'git-branch'
  }

  if (kind === 'release') {
    return 'megaphone'
  }

  return 'chat-circle'
}

export function getKindLabel(kind: ForumThreadKind): string {
  if (kind === 'question') {
    return 'Question'
  }

  if (kind === 'rfc') {
    return 'RFC'
  }

  if (kind === 'release') {
    return 'Release'
  }

  return 'Discussion'
}

export function getChannelLabel(id: string): string {
  return CHANNELS.find((ch) => ch.id === id)?.label ?? id
}

export function renderInlineText(
  text: string,
  query?: ForumQueryState,
  basePath = '/forum'
): unknown[] {
  const parts = text.split(INLINE_FORMAT_RE)

  return parts.map((part) => {
    if (
      part.startsWith('**') &&
      part.endsWith('**') &&
      part.length > 4
    ) {
      return <strong>{part.slice(2, -2)}</strong>
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code>{part.slice(1, -1)}</code>
    }

    if (part.startsWith('#') && part.length === 5) {
      const target = INITIAL_THREADS.find((item) => item.num === part)

      if (target) {
        return (
          <a
            href={`/forum/${encodeURIComponent(target.id)}`}
            class={css.inlineRef}
            data-open-thread={target.id}
          >
            {part}
          </a>
        )
      }

      return <span class={css.inlineRef}>{part}</span>
    }

    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const member = Object.values(MEMBERS).find(
        (m) => m.handle.toLowerCase() === lower
      )

      if (member) {
        const href = query
          ? buildForumHref(query, { member: member.id }, basePath)
          : `${basePath}?member=${encodeURIComponent(member.id)}`

        return (
          <a
            href={href}
            class={css.inlineRef}
            data-variant='mention'
            data-open-member={member.id}
          >
            {part}
          </a>
        )
      }

      return <span class={css.inlineRef}>{part}</span>
    }

    return part
  })
}
