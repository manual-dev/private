import { sql } from '#database'

import { buildForumHref, type ForumQueryState } from './query.ts'
import * as css from './style.css'

import type {
  ForumMember,
  ForumReply,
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

export interface InlineRefContext {
  threadIdByNum: Map<string, string>
  membersByHandle: Map<string, ForumMember>
}

export function renderInlineText(
  text: string,
  refs: InlineRefContext,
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
      const targetId = refs.threadIdByNum.get(part)

      if (targetId) {
        return (
          <a
            href={`/forum/${encodeURIComponent(targetId)}`}
            class={css.inlineRef}
            data-open-thread={targetId}
          >
            {part}
          </a>
        )
      }

      return <span class={css.inlineRef}>{part}</span>
    }

    if (part.startsWith('@') && part.length > 1) {
      const member = refs.membersByHandle.get(part.toLowerCase())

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

export async function loadInlineRefContext(): Promise<InlineRefContext> {
  const [threadRes, memberRes] = await Promise.all([
    sql<{ id: string; num: string }>`SELECT id, num FROM forum_threads`,
    sql<{ id: string; handle: string }>`SELECT id, handle FROM forum_members`
  ])

  if (threadRes[1]) {
    throw threadRes[1]
  }

  if (memberRes[1]) {
    throw memberRes[1]
  }

  const threadIdByNum = new Map<string, string>()

  for (const row of threadRes[0]) {
    threadIdByNum.set(row.num, row.id)
  }

  const membersByHandle = new Map<string, ForumMember>()

  for (const row of memberRes[0]) {
    membersByHandle.set(row.handle.toLowerCase(), {
      id: row.id,
      name: '',
      handle: row.handle,
      avatar: '',
      banner: '',
      bio: '',
      location: '',
      joined: '',
      threadsCount: 0,
      repliesCount: 0,
      solutionsCount: 0
    })
  }

  return { threadIdByNum, membersByHandle }
}
