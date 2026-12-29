import { getContext } from '#context'

import { OpActionBar } from './ActionBar/index.tsx'
import { getForumOpData } from './api.ts'
import { OpBody } from './Body/index.tsx'
import { OpHeader } from './Header/index.tsx'
import { OpPoll } from './Poll/index.tsx'
import { OpSolutionBanner } from './SolutionBanner/index.tsx'
import * as css from './style.css'

function buildBaseHref(): string {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const sp = new URLSearchParams(new URL(ctx.request.url).search)
  sp.delete('member')
  const base = threadId ? `/forum/${encodeURIComponent(threadId)}` : '/forum'
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

export async function OP() {
  const threadId = getContext().params?.id ?? ''
  const data = await getForumOpData(threadId)

  if (!data) {
    return null
  }

  const baseHref = buildBaseHref()
  const sep = baseHref.includes('?') ? '&' : '?'
  const memberHref = `${baseHref}${sep}member=${encodeURIComponent(data.author.id)}`

  return (
    <>
      <OpHeader
        thread={data}
        channelLabel={data.channelLabel}
        totalReplies={data.totalReplies}
      />

      <article
        class={css.node}
        id='fr-thread-op'
        data-node='true'
      >
        <div
          class={css.nodeRow}
          data-node-row='true'
        >
          <div class={css.nodeGutter}>
            <a
              href={memberHref}
              class={css.avBtn}
              data-open-member={data.author.id}
              aria-label={`View ${data.author.name}'s profile`}
            >
              <img
                src={data.author.avatar}
                alt={data.author.name}
                class={css.avatar}
                data-illus={data.author.illustrated ? 'true' : 'false'}
              />
              {data.author.online ? (
                <span
                  class={css.dotOnline}
                  aria-hidden='true'
                />
              ) : null}
            </a>
          </div>

          <div
            class={css.nodeBody}
            data-node-body='true'
          >
            <div class={css.byline}>
              <a
                href={memberHref}
                class={css.authorName}
                data-open-member={data.author.id}
                data-author-name='true'
              >
                {data.author.name}
              </a>
              <span class={css.roleTag}>Author</span>
              <span class={css.handle}>{data.author.handle}</span>
              <span class={css.sep}>·</span>
              <time class={css.time}>{data.createdLabel}</time>
            </div>

            <OpBody
              paragraphs={data.paragraphs}
              figure={data.figure}
              code={data.code}
              memberBaseHref={baseHref}
            />

            <OpActionBar
              threadId={data.id}
              votes={data.votes}
              upvoted={data.upvoted}
              reactions={data.reactions}
            />
          </div>
        </div>
      </article>

      <OpPoll threadId={data.id} />

      <OpSolutionBanner
        solutionExcerpt={data.solutionExcerpt}
        solutionAuthorName={data.solutionAuthorName}
      />
    </>
  )
}
