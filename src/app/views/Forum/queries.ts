import { sql } from '#database'

import type {
  ForumChannelId,
  ForumChannelMeta,
  ForumMember,
  ForumPoll,
  ForumReaction,
  ForumReply,
  ForumThread,
  ForumThreadKind
} from './types.ts'

export const CURRENT_USER_ID = 'nina'

export interface MemberRow {
  id: string
  name: string
  handle: string
  role: string | null
  avatar: string
  banner: string
  online: number
  illustrated: number
  bio: string
  location: string
  joined: string
  threads_count: number
  replies_count: number
  solutions_count: number
}

export interface ChannelRow {
  id: string
  label: string
  sort_order: number
}

export interface ThreadRow {
  id: string
  num: string
  channel_id: string
  kind: ForumThreadKind
  title: string
  preview: string
  author_id: string
  time_label: string
  updated_label: string
  created_label: string
  created_at: number
  views: string
  read_time: string
  pinned: number
  solved: number
  unread: number
  saved: number
  watching: number
  votes: number
  upvoted: number
  op_paragraphs_json: string
  figure_src: string | null
  figure_alt: string | null
  figure_caption: string | null
  code_filename: string | null
  code_language: string | null
  code_body: string | null
}

export interface ReplyRow {
  id: string
  thread_id: string
  parent_id: string | null
  author_id: string
  time_label: string
  created_at: number
  votes: number
  upvoted: number
  is_solution: number
  paragraphs_json: string
  code_filename: string | null
  code_language: string | null
  code_body: string | null
  is_own: number
}

export interface ReactionRow {
  target_type: 'thread' | 'reply'
  target_id: string
  emoji: string
  count: number
  active: number
}

export function mapMember(row: MemberRow): ForumMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar,
    banner: row.banner,
    online: row.online === 1,
    illustrated: row.illustrated === 1,
    bio: row.bio,
    location: row.location,
    joined: row.joined,
    threadsCount: row.threads_count,
    repliesCount: row.replies_count,
    solutionsCount: row.solutions_count
  }
}

export function parseParagraphs(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

export function buildReplyTree(
  rows: ReplyRow[],
  reactionsByReply: Map<string, ForumReaction[]>
): ForumReply[] {
  const byId = new Map<string, ForumReply>()
  const roots: ForumReply[] = []

  for (const row of rows) {
    const reply: ForumReply = {
      id: row.id,
      authorId: row.author_id,
      time: row.time_label,
      createdAt: row.created_at,
      votes: row.votes,
      upvoted: row.upvoted === 1,
      isSolution: row.is_solution === 1,
      paragraphs: parseParagraphs(row.paragraphs_json),
      code:
        row.code_filename && row.code_body
          ? {
              filename: row.code_filename,
              language: row.code_language ?? 'text',
              code: row.code_body
            }
          : undefined,
      reactions: reactionsByReply.get(row.id) ?? [],
      children: [],
      isOwn: row.is_own === 1
    }

    byId.set(reply.id, reply)
  }

  for (const row of rows) {
    const node = byId.get(row.id)
    if (!node) {
      continue
    }

    if (row.parent_id) {
      const parent = byId.get(row.parent_id)
      if (parent) {
        parent.children = parent.children ?? []
        parent.children.push(node)
        continue
      }
    }

    roots.push(node)
  }

  return roots
}

export function mapThreadBase(row: ThreadRow): ForumThread & { watching: boolean } {
  return {
    id: row.id,
    num: row.num,
    channel: row.channel_id as Exclude<ForumChannelId, 'all'>,
    kind: row.kind,
    title: row.title,
    preview: row.preview,
    authorId: row.author_id,
    time: row.time_label,
    updatedLabel: row.updated_label,
    createdLabel: row.created_label,
    createdAt: row.created_at,
    views: row.views,
    readTime: row.read_time,
    pinned: row.pinned === 1,
    solved: row.solved === 1,
    unread: row.unread === 1,
    saved: row.saved === 1,
    watching: row.watching === 1,
    votes: row.votes,
    upvoted: row.upvoted === 1,
    tags: [],
    relatedIds: [],
    opParagraphs: parseParagraphs(row.op_paragraphs_json),
    figure:
      row.figure_src && row.figure_alt && row.figure_caption
        ? {
            src: row.figure_src,
            alt: row.figure_alt,
            caption: row.figure_caption
          }
        : undefined,
    code:
      row.code_filename && row.code_body
        ? {
            filename: row.code_filename,
            language: row.code_language ?? 'text',
            code: row.code_body
          }
        : undefined,
    reactions: [],
    replies: []
  }
}

export async function listChannels(): Promise<ForumChannelMeta[]> {
  const [rows, err] = await sql<ChannelRow>`
    SELECT id, label, sort_order
    FROM forum_channels
    ORDER BY sort_order ASC
  `

  if (err) {
    throw err
  }

  return rows.map((row) => ({
    id: row.id as ForumChannelId,
    label: row.label
  }))
}

export async function getMemberById(
  id: string
): Promise<ForumMember | undefined> {
  const [rows, err] = await sql<MemberRow>`
    SELECT * FROM forum_members WHERE id = ${id} LIMIT 1
  `

  if (err) {
    throw err
  }

  return rows[0] ? mapMember(rows[0]) : undefined
}

export async function getMembersMap(): Promise<Record<string, ForumMember>> {
  const [rows, err] = await sql<MemberRow>`SELECT * FROM forum_members`

  if (err) {
    throw err
  }

  const out: Record<string, ForumMember> = {}

  for (const row of rows) {
    out[row.id] = mapMember(row)
  }

  return out
}

export async function getThreadNumMap(): Promise<Map<string, string>> {
  const [rows, err] = await sql<{ id: string; num: string }>`
    SELECT id, num FROM forum_threads
  `

  if (err) {
    throw err
  }

  return new Map(rows.map((row) => [row.num, row.id]))
}

export async function threadExists(id: string): Promise<boolean> {
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM forum_threads WHERE id = ${id} LIMIT 1
  `

  if (err) {
    throw err
  }

  return rows.length > 0
}

export async function getThreadMeta(id: string): Promise<{
  id: string
  num: string
  title: string
  channel: string
  channelLabel: string
  solved: boolean
  saved: boolean
  watching: boolean
} | null> {
  const [rows, err] = await sql<{
    id: string
    num: string
    title: string
    channel_id: string
    channel_label: string
    solved: number
    saved: number
    watching: number
  }>`
    SELECT t.id, t.num, t.title, t.channel_id, c.label AS channel_label,
           t.solved, t.saved, t.watching
    FROM forum_threads t
    JOIN forum_channels c ON c.id = t.channel_id
    WHERE t.id = ${id}
    LIMIT 1
  `

  if (err) {
    throw err
  }

  const row = rows[0]

  if (!row) {
    return null
  }

  return {
    id: row.id,
    num: row.num,
    title: row.title,
    channel: row.channel_id,
    channelLabel: row.channel_label,
    solved: row.solved === 1,
    saved: row.saved === 1,
    watching: row.watching === 1
  }
}

export async function getThreadPoll(
  threadId: string
): Promise<(ForumPoll & { pickedOptionId: string | null }) | undefined> {
  const [pollRows, pollErr] = await sql<{
    question: string
    status_label: string
    closes_in: string
    picked_option_id: string | null
  }>`
    SELECT question, status_label, closes_in, picked_option_id
    FROM forum_polls
    WHERE thread_id = ${threadId}
    LIMIT 1
  `

  if (pollErr) {
    throw pollErr
  }

  const poll = pollRows[0]

  if (!poll) {
    return undefined
  }

  const [optRows, optErr] = await sql<{
    id: string
    label: string
    votes: number
  }>`
    SELECT id, label, votes
    FROM forum_poll_options
    WHERE thread_id = ${threadId}
    ORDER BY sort_order ASC
  `

  if (optErr) {
    throw optErr
  }

  return {
    question: poll.question,
    statusLabel: poll.status_label,
    closesIn: poll.closes_in,
    pickedOptionId: poll.picked_option_id,
    options: optRows
  }
}
