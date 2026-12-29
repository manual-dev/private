import { Form } from '#ui'
import {
  addHangoutMoment,
  addHangoutQueueItem,
  deleteHangoutMoment,
  getHangoutsMembersMap,
  playHangoutQueueItem,
  voteHangoutPoll,
  voteHangoutQueue
} from '../api.ts'
import { CURRENT_USER_ID } from '../constants.ts'
import * as loungePaneCss from '../LoungePane/style.css'
import * as overlaysCss from '../Overlays/style.css'
import { buildHangoutsHref } from '../href.ts'
import * as hgCss from '../style.css'
import { jumpToSec } from '../Theater/browser.ts'
import { formatTimestamp } from '../utils.ts'
import * as css from './style.css'

import type { HangoutsQueryState } from '../href.ts'
import type { HangoutRoom } from '../types.ts'

export async function Details({
  initialRoom,
  query
}: {
  initialRoom: HangoutRoom
  query: HangoutsQueryState
}) {
  const members = await getHangoutsMembersMap()
  const sortedQueue = initialRoom.queue
  const sortedMoments = initialRoom.moments

  return (
    <section class={css.details} aria-label='Screening details'>
      <nav class={css.detailsTabs} aria-label='Screening sections'>
        <a
          href={buildHangoutsHref(initialRoom.id, query, { tab: 'overview' })}
          class={css.dtab}
          data-stage-tab='overview'
          data-active={query.tab === 'overview' ? 'true' : undefined}
          aria-current={query.tab === 'overview' ? 'page' : undefined}
        >
          Overview
        </a>
        <a
          href={buildHangoutsHref(initialRoom.id, query, { tab: 'queue' })}
          class={css.dtab}
          data-stage-tab='queue'
          data-active={query.tab === 'queue' ? 'true' : undefined}
          aria-current={query.tab === 'queue' ? 'page' : undefined}
        >
          Up Next
          <span class={css.tabCount} id='hg-queue-count-badge'>
            {initialRoom.queue.length}
          </span>
        </a>
        <a
          href={buildHangoutsHref(initialRoom.id, query, { tab: 'polls' })}
          class={css.dtab}
          data-stage-tab='polls'
          data-active={query.tab === 'polls' ? 'true' : undefined}
          aria-current={query.tab === 'polls' ? 'page' : undefined}
        >
          Polls
        </a>
        <a
          href={buildHangoutsHref(initialRoom.id, query, { tab: 'moments' })}
          class={css.dtab}
          data-stage-tab='moments'
          data-active={query.tab === 'moments' ? 'true' : undefined}
          aria-current={query.tab === 'moments' ? 'page' : undefined}
        >
          Moments
          <span class={css.tabCount} id='hg-moments-count-badge'>
            {initialRoom.moments.length}
          </span>
        </a>
      </nav>

      <div
        class={css.dpanel}
        id='hg-stage-panel-overview'
        hidden={query.tab !== 'overview'}
      >
        <div class={css.overviewGrid}>
          <div class={css.ovCol}>
            <h3>About this screening</h3>
            <p>{initialRoom.desc}</p>
            <div class={css.ovMeta}>
              {initialRoom.topics.map((t, i) => (
                <span key={t}>
                  {i > 0 ? ' · ' : ''}#{t}
                </span>
              ))}
              <span>
                {' '}
                · {initialRoom.nocookie ? 'YouTube no-cookie' : 'YouTube embed'}
              </span>
            </div>
          </div>
          <div class={css.ovCol}>
            <h3>Recent moments</h3>
            <div class={css.ovMoments}>
              {initialRoom.moments.length > 0 ? (
                initialRoom.moments.slice(0, 3).map((mo) => (
                  <button
                    key={mo.id}
                    type='button'
                    class={css.momentRow}
                    data-jump-sec={String(mo.atSec)}
                    onclick={jumpToSec}
                  >
                    <span class={css.moTs}>
                      {formatTimestamp(mo.atSec)}
                    </span>
                    <span class={css.moLbl}>{mo.label}</span>
                  </button>
                ))
              ) : (
                <p class={hgCss.empty}>
                  Press Mark moment above to bookmark a scene.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        class={css.dpanel}
        id='hg-stage-panel-queue'
        hidden={query.tab !== 'queue'}
      >
        <Form
          action={addHangoutQueueItem}
          class={css.inlineForm}
          id='hg-queue-add-form'
        >
          <input type='hidden' name='roomId' value={initialRoom.id} />
          <input
            id='hg-queue-url-input'
            name='url'
            type='text'
            placeholder='Paste a YouTube link for Up Next…'
            aria-label='Suggest YouTube URL'
            required
          />
          <input
            id='hg-queue-title-input'
            name='title'
            type='text'
            placeholder='Short title (optional)'
            aria-label='Video title'
          />
          <button type='submit' class={css.primaryBtn}>
            Add to queue
          </button>
        </Form>
        <div class={css.queueList} id='hg-queue-list'>
          {sortedQueue.length > 0 ? (
            sortedQueue.map((q) => (
              <div key={q.id} class={loungePaneCss.qRow}>
                <div class={loungePaneCss.qThumb}>
                  <img
                    src={q.thumb}
                    alt=''
                    referrerPolicy='no-referrer'
                    loading='lazy'
                  />
                </div>
                <div class={loungePaneCss.qMain}>
                  <strong>{q.title}</strong>
                  <span>
                    {q.duration} · Suggested by {q.by}
                  </span>
                </div>
                <div class={loungePaneCss.qActions}>
                  <button
                    action={voteHangoutQueue}
                    data={{ queueId: q.id }}
                    class={loungePaneCss.voteBtn}
                  >
                    ▲ {q.votes}
                  </button>
                  <button
                    action={playHangoutQueueItem}
                    data={{ roomId: initialRoom.id, queueId: q.id }}
                    class={hgCss.ghostBtn}
                    data-play-queue={q.id}
                  >
                    Play
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p class={hgCss.empty}>Queue is open — add a YouTube link above.</p>
          )}
        </div>
      </div>

      <div
        class={css.dpanel}
        id='hg-stage-panel-polls'
        hidden={query.tab !== 'polls'}
      >
        <div class={css.pollsStack} id='hg-stage-polls-list'>
          {initialRoom.polls.length > 0 ? (
            initialRoom.polls.map((poll) => {
              const total = poll.options.reduce((sum, o) => sum + o.votes, 0)
              const denom = Math.max(1, total)
              return (
                <div key={poll.id} class={loungePaneCss.pollCard}>
                  <div class={loungePaneCss.pcHead}>
                    <strong>{poll.question}</strong>
                    <span>{total} votes</span>
                  </div>
                  {poll.options.map((o, idx) => {
                    const ratio = o.votes / denom
                    const pct = Math.round(ratio * 100)
                    return (
                      <button
                        key={o.label}
                        action={voteHangoutPoll}
                        data={{ pollId: poll.id, optionIdx: idx }}
                        class={loungePaneCss.pollOpt}
                      >
                        <span
                          class={loungePaneCss.poFill}
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                        <span class={loungePaneCss.poLbl}>{o.label}</span>
                        <span class={loungePaneCss.poPct}>{pct}%</span>
                      </button>
                    )
                  })}
                </div>
              )
            })
          ) : (
            <p class={hgCss.empty}>No active polls yet.</p>
          )}
        </div>
      </div>

      <div
        class={css.dpanel}
        id='hg-stage-panel-moments'
        hidden={query.tab !== 'moments'}
      >
        <Form
          action={addHangoutMoment}
          class={css.inlineForm}
          data-variant='note'
          id='hg-stage-note-form'
        >
          <input type='hidden' name='roomId' value={initialRoom.id} />
          <input
            type='hidden'
            name='atSec'
            value={String(initialRoom.elapsedSec)}
          />
          <input
            id='hg-stage-note-input'
            name='label'
            type='text'
            placeholder='Save a thought at the current timestamp…'
            aria-label='Moment note'
            required
          />
          <button type='submit' class={css.primaryBtn}>
            Save moment
          </button>
        </Form>
        <div class={css.momentsList} id='hg-stage-moments-list'>
          {sortedMoments.length > 0 ? (
            sortedMoments.map((mo) => {
              const author =
                members[mo.authorId] ?? members[CURRENT_USER_ID]
              const tag = mo.shared ? (author?.name ?? 'Member') : 'Private'
              return (
                <div key={mo.id} class={css.momentRow}>
                  <button
                    type='button'
                    class={css.moTs}
                    data-jump-sec={String(mo.atSec)}
                    onclick={jumpToSec}
                  >
                    {formatTimestamp(mo.atSec)}
                  </button>
                  <span class={css.moLbl}>{mo.label}</span>
                  <span class={overlaysCss.moMeta}>{tag}</span>
                  <button
                    action={deleteHangoutMoment}
                    data={{ momentId: mo.id }}
                    class={overlaysCss.moDel}
                    aria-label='Remove moment'
                  >
                    ×
                  </button>
                </div>
              )
            })
          ) : (
            <p class={hgCss.empty}>
              Mark a moment on the timeline or jot a note above.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
