import * as api from './api.ts'
import * as css from './style.css'

export interface PostPollOption {
  id: string
  label: string
  votes: number
}

export interface PostPollData {
  question: string
  closesIn: string
  options: PostPollOption[]
}

export function PollCard({
  postId,
  poll
}: {
  postId: string
  poll?: PostPollData
}) {
  if (!poll) {
    return null
  }

  const totalVotes = poll.options.reduce(
    (sum, option) => sum + option.votes,
    0
  )

  return (
    <div
      class={css.poll}
      data-poll={postId}
      data-has-vote='false'
    >
      <div class={css.pollHead}>
        <span class={css.pollQ}>{poll.question}</span>
        <span class={css.pollMeta}>
          <span data-poll-total=''>{String(totalVotes)}</span> votes ·{' '}
          {poll.closesIn}
        </span>
      </div>
      <div class={css.pollOptions}>
        {poll.options.map((option) => {
          const pct =
            totalVotes > 0
              ? Math.round((option.votes / totalVotes) * 100)
              : 0

          return (
            <button
              action={api.voteSocialPoll}
              data={{ postId, optionId: option.id }}
              class={css.pollOpt}
              style={`--poll-pct:${pct}%`}
            >
              <span
                class={css.pollFill}
                aria-hidden='true'
              />
              <span class={css.pollLabel}>{option.label}</span>
              <span
                class={css.pollPct}
                data-poll-pct=''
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
