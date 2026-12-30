import * as api from './api.ts'
import * as css from './style.css'

export async function OpPoll({ threadId }: { threadId: string }) {
  const poll = await api.getOpPoll(threadId)
  if (!poll) {
    return null
  }

  const pollTotal = poll.options.reduce(
    (sum, option) => sum + option.votes,
    0
  )

  return (
    <div
      class={css.poll}
      id='fr-poll-mount'
      data-poll='true'
      data-has-vote={poll.pickedOptionId ? 'true' : 'false'}
    >
      <div class={css.pollHead}>
        <span class={css.pollQ}>{poll.question}</span>
        <span
          class={css.pollMeta}
          data-poll-meta='true'
        >
          {poll.statusLabel} · {pollTotal} votes · {poll.closesIn}
        </span>
      </div>
      <div class={css.pollOpts}>
        {poll.options.map((opt) => {
          const pct =
            pollTotal > 0
              ? Math.round((opt.votes / pollTotal) * 100)
              : 0
          const selected = poll.pickedOptionId === opt.id

          return (
            <button
              action={api.votePollOption}
              data={{ threadId, optionId: opt.id }}
              class={css.pollOpt}
              data-selected={selected ? 'true' : 'false'}
              data-action='vote-poll'
              data-option-id={opt.id}
              style={{ '--poll-pct': `${pct}%` }}
            >
              <span
                class={css.pollFill}
                aria-hidden='true'
              />
              <span class={css.pollLabel}>{opt.label}</span>
              <span
                class={css.pollPct}
                data-poll-pct='true'
              >
                {pct}%
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
