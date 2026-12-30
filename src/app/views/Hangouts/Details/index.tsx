import { Form } from '#ui'
import { getCurrentUser } from '../../../lib/auth.ts'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface DetailsQuery {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

export interface DetailsRoom {
  id: string
  desc: string
  topics: string[]
  nocookie: boolean
  elapsedSec: number
  queue: Array<{
    id: string
    title: string
    by: string
    duration: string
    thumb: string
    votes: number
  }>
  polls: Array<{
    id: string
    question: string
    options: Array<{ label: string; votes: number }>
  }>
  moments: Array<{
    id: string
    atSec: number
    label: string
    authorId: string
    shared?: boolean
  }>
}

function formatTimestamp(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

function buildHref(
  roomId: string,
  query: DetailsQuery,
  overrides: Partial<DetailsQuery> = {}
): string {
  const params = new URLSearchParams()
  const vibe = overrides.vibe ?? query.vibe
  const q = overrides.q ?? query.q
  const layout = overrides.layout ?? query.layout
  const tab = overrides.tab ?? query.tab
  const panel = overrides.panel ?? query.panel
  const lights = overrides.lights ?? query.lights
  const admin = overrides.admin ?? query.admin
  const compact = overrides.compact ?? query.compact

  if (vibe && vibe !== 'all') {
    params.set('vibe', vibe)
  }
  if (q) {
    params.set('q', q)
  }
  if (layout && layout !== 'side') {
    params.set('layout', layout)
  }
  if (tab && tab !== 'overview') {
    params.set('tab', tab)
  }
  if (panel && panel !== 'chat') {
    params.set('panel', panel)
  }
  if (lights === 'dim') {
    params.set('lights', 'dim')
  }
  if (admin) {
    params.set('admin', 'true')
  }
  if (compact) {
    params.set('compact', 'true')
  }

  const qs = params.toString()
  const base = `/hangouts/${encodeURIComponent(roomId)}`
  return qs ? `${base}?${qs}` : base
}

export async function Details({
  initialRoom,
  query
}: {
  initialRoom: DetailsRoom
  query: DetailsQuery
}) {
  const user = await getCurrentUser()
  const members = await api.getDetailsMembersMap()
  const sortedQueue = initialRoom.queue
  const sortedMoments = initialRoom.moments

  return (
    <section
      class={css.details}
      aria-label='Screening details'
    >
      <nav
        class={css.detailsTabs}
        aria-label='Screening sections'
      >
        <a
          href={buildHref(initialRoom.id, query, { tab: 'overview' })}
          class={css.dtab}
          data-stage-tab='overview'
          data-active={query.tab === 'overview' ? 'true' : undefined}
          aria-current={query.tab === 'overview' ? 'page' : undefined}
        >
          Overview
        </a>
        <a
          href={buildHref(initialRoom.id, query, { tab: 'queue' })}
          class={css.dtab}
          data-stage-tab='queue'
          data-active={query.tab === 'queue' ? 'true' : undefined}
          aria-current={query.tab === 'queue' ? 'page' : undefined}
        >
          Up Next
          <span
            class={css.tabCount}
            id='hg-queue-count-badge'
          >
            {initialRoom.queue.length}
          </span>
        </a>
        <a
          href={buildHref(initialRoom.id, query, { tab: 'polls' })}
          class={css.dtab}
          data-stage-tab='polls'
          data-active={query.tab === 'polls' ? 'true' : undefined}
          aria-current={query.tab === 'polls' ? 'page' : undefined}
        >
          Polls
        </a>
        <a
          href={buildHref(initialRoom.id, query, { tab: 'moments' })}
          class={css.dtab}
          data-stage-tab='moments'
          data-active={query.tab === 'moments' ? 'true' : undefined}
          aria-current={query.tab === 'moments' ? 'page' : undefined}
        >
          Moments
          <span
            class={css.tabCount}
            id='hg-moments-count-badge'
          >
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
                ·{' '}
                {initialRoom.nocookie
                  ? 'YouTube no-cookie'
                  : 'YouTube embed'}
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
                    onclick={browser.jumpToSec}
                  >
                    <span class={css.moTs}>
                      {formatTimestamp(mo.atSec)}
                    </span>
                    <span class={css.moLbl}>{mo.label}</span>
                  </button>
                ))
              ) : (
                <p class={css.emptyNotice}>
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
          action={api.addHangoutQueueItem}
          class={css.inlineForm}
          id='hg-queue-add-form'
        >
          <input
            type='hidden'
            name='roomId'
            value={initialRoom.id}
          />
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
          <button
            type='submit'
            class={css.actionPrimary}
          >
            Add to queue
          </button>
        </Form>
        <div
          class={css.queueList}
          id='hg-queue-list'
        >
          {sortedQueue.length > 0 ? (
            sortedQueue.map((q) => (
              <div
                key={q.id}
                class={css.qRow}
              >
                <div class={css.qThumb}>
                  <img
                    src={q.thumb}
                    alt=''
                    referrerPolicy='no-referrer'
                    loading='lazy'
                  />
                </div>
                <div class={css.qMain}>
                  <strong>{q.title}</strong>
                  <span>
                    {q.duration} · Suggested by {q.by}
                  </span>
                </div>
                <div class={css.qActions}>
                  <button
                    action={api.voteHangoutQueue}
                    data={{ queueId: q.id }}
                    class={css.voteBtn}
                  >
                    ▲ {q.votes}
                  </button>
                  <button
                    action={api.playHangoutQueueItem}
                    data={{ roomId: initialRoom.id, queueId: q.id }}
                    class={css.actionGhost}
                    data-play-queue={q.id}
                  >
                    Play
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p class={css.emptyNotice}>
              Queue is open — add a YouTube link above.
            </p>
          )}
        </div>
      </div>

      <div
        class={css.dpanel}
        id='hg-stage-panel-polls'
        hidden={query.tab !== 'polls'}
      >
        <div
          class={css.pollsStack}
          id='hg-stage-polls-list'
        >
          {initialRoom.polls.length > 0 ? (
            initialRoom.polls.map((poll) => {
              const total = poll.options.reduce(
                (sum, o) => sum + o.votes,
                0
              )
              const denom = Math.max(1, total)
              return (
                <div
                  key={poll.id}
                  class={css.pollCard}
                >
                  <div class={css.pcHead}>
                    <strong>{poll.question}</strong>
                    <span>{total} votes</span>
                  </div>
                  {poll.options.map((o, idx) => {
                    const ratio = o.votes / denom
                    const pct = Math.round(ratio * 100)
                    return (
                      <button
                        key={o.label}
                        action={api.voteHangoutPoll}
                        data={{ pollId: poll.id, optionIdx: idx }}
                        class={css.pollOpt}
                      >
                        <span
                          class={css.poFill}
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                        <span class={css.poLbl}>{o.label}</span>
                        <span class={css.poPct}>{pct}%</span>
                      </button>
                    )
                  })}
                </div>
              )
            })
          ) : (
            <p class={css.emptyNotice}>No active polls yet.</p>
          )}
        </div>
      </div>

      <div
        class={css.dpanel}
        id='hg-stage-panel-moments'
        hidden={query.tab !== 'moments'}
      >
        <Form
          action={api.addHangoutMoment}
          class={css.inlineForm}
          data-variant='note'
          id='hg-stage-note-form'
        >
          <input
            type='hidden'
            name='roomId'
            value={initialRoom.id}
          />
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
          <button
            type='submit'
            class={css.actionPrimary}
          >
            Save moment
          </button>
        </Form>
        <div
          class={css.momentsList}
          id='hg-stage-moments-list'
        >
          {sortedMoments.length > 0 ? (
            sortedMoments.map((mo) => {
              const author =
                members[mo.authorId] ?? (user ? members[user.id] : undefined)
              const tag = mo.shared
                ? (author?.name ?? 'Member')
                : 'Private'
              return (
                <div
                  key={mo.id}
                  class={css.momentRow}
                >
                  <button
                    type='button'
                    class={css.moTs}
                    data-jump-sec={String(mo.atSec)}
                    onclick={browser.jumpToSec}
                  >
                    {formatTimestamp(mo.atSec)}
                  </button>
                  <span class={css.moLbl}>{mo.label}</span>
                  <span class={css.moMeta}>{tag}</span>
                  <button
                    action={api.deleteHangoutMoment}
                    data={{ momentId: mo.id }}
                    class={css.moDel}
                    aria-label='Remove moment'
                  >
                    ×
                  </button>
                </div>
              )
            })
          ) : (
            <p class={css.emptyNotice}>
              Mark a moment on the timeline or jot a note above.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
