import { getContext } from '#context'

import * as api from './api.ts'
import { ReplyNode } from './ReplyNode/index.tsx'
import { ReplySortBar } from './ReplySortBar/index.tsx'
import * as css from './style.css'

import type { ReplySort } from './api.ts'

const VALID_SORTS = new Set<ReplySort>(['oldest', 'newest', 'top'])

function buildReplyHref(
  basePath: string,
  sp: URLSearchParams,
  sort: ReplySort
): string {
  const next = new URLSearchParams(sp)
  if (sort === 'oldest') {
    next.delete('replySort')
  } else {
    next.set('replySort', sort)
  }
  const qs = next.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export async function ReplyList() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const sp = new URL(ctx.request.url).searchParams
  const rawSort = sp.get('replySort') ?? 'oldest'
  const replySort: ReplySort = VALID_SORTS.has(rawSort as ReplySort)
    ? (rawSort as ReplySort)
    : 'oldest'
  const basePath = threadId
    ? `/forum/${encodeURIComponent(threadId)}`
    : '/forum'

  const memberSp = new URLSearchParams(sp)
  memberSp.delete('member')
  const memberQs = memberSp.toString()
  const memberBaseHref = memberQs
    ? `${basePath}?${memberQs}`
    : basePath

  const { opAuthorId, totalReplies, replies, members, refs } =
    await api.getForumReplyListData(threadId, replySort)

  return (
    <>
      <ReplySortBar
        totalReplies={totalReplies}
        replySort={replySort}
        sortHrefs={{
          oldest: buildReplyHref(basePath, sp, 'oldest'),
          newest: buildReplyHref(basePath, sp, 'newest'),
          top: buildReplyHref(basePath, sp, 'top')
        }}
      />

      <div
        class={css.repliesContainer}
        id='fr-replies-container'
      >
        {replies.map((reply) => (
          <ReplyNode
            reply={reply}
            threadId={threadId}
            opAuthorId={opAuthorId}
            members={members}
            refs={refs}
            isChild={false}
            memberBaseHref={memberBaseHref}
          />
        ))}
      </div>
    </>
  )
}
