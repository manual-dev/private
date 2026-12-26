import { formatTimestamp } from '../data.ts'
import type { HangoutRoom } from '../data.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Details({
  initialRoom
}: {
  initialRoom: HangoutRoom
}) {
  return (
    <section class={css.details} aria-label='Screening details'>
      <div class={css.detailsTabs} role='tablist'>
        <button
          type='button'
          class={css.dtab}
          role='tab'
          data-stage-tab='overview'
          data-active='true'
        >
          Overview
        </button>
        <button
          type='button'
          class={css.dtab}
          role='tab'
          data-stage-tab='queue'
        >
          Up Next
          <span class={parentCss.tabCount} id='hg-queue-count-badge'>
            {initialRoom.queue.length}
          </span>
        </button>
        <button
          type='button'
          class={css.dtab}
          role='tab'
          data-stage-tab='polls'
        >
          Polls
        </button>
        <button
          type='button'
          class={css.dtab}
          role='tab'
          data-stage-tab='moments'
        >
          Moments
          <span class={parentCss.tabCount} id='hg-moments-count-badge'>
            {initialRoom.moments.length}
          </span>
        </button>
      </div>

      <div class={css.dpanel} id='hg-stage-panel-overview'>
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
              <span> · YouTube no-cookie</span>
            </div>
          </div>
          <div class={css.ovCol}>
            <h3>Recent moments</h3>
            <div class={css.ovMoments}>
              {initialRoom.moments.slice(0, 3).map((mo) => (
                <button
                  key={mo.id}
                  type='button'
                  class={css.momentRow}
                  data-jump-sec={String(mo.atSec)}
                >
                  <span class={css.moTs}>
                    {formatTimestamp(mo.atSec)}
                  </span>
                  <span class={css.moLbl}>{mo.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div class={css.dpanel} id='hg-stage-panel-queue' hidden>
        <form class={css.inlineForm} id='hg-queue-add-form'>
          <input
            id='hg-queue-url-input'
            type='text'
            placeholder='Paste a YouTube link for Up Next…'
            aria-label='Suggest YouTube URL'
            required
          />
          <input
            id='hg-queue-title-input'
            type='text'
            placeholder='Short title (optional)'
            aria-label='Video title'
          />
          <button type='submit' class={parentCss.primaryBtn}>
            Add to queue
          </button>
        </form>
        <div class={css.queueList} id='hg-queue-list' />
      </div>

      <div class={css.dpanel} id='hg-stage-panel-polls' hidden>
        <div class={css.pollsStack} id='hg-stage-polls-list' />
      </div>

      <div class={css.dpanel} id='hg-stage-panel-moments' hidden>
        <form
          class={`${css.inlineForm} ${css.note}`}
          id='hg-stage-note-form'
        >
          <input
            id='hg-stage-note-input'
            type='text'
            placeholder='Save a thought at the current timestamp…'
            aria-label='Moment note'
          />
          <button type='submit' class={parentCss.primaryBtn}>
            Save moment
          </button>
        </form>
        <div class={css.momentsList} id='hg-stage-moments-list' />
      </div>
    </section>
  )
}
