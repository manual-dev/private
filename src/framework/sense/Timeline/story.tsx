import { Timeline, TimelineItem } from './index.tsx'

export const meta = {
  id: 'timeline',
  title: 'Timeline',
  group: 'Data',
  status: 'stable',
  pattern: 'List',
  summary: 'Vertical hairline <ol> with semantic category dots and <time> metadata.',
  tokens: ['--line-hair', '--accent', '--done', '--warn', '--del', '--ink-3'],
  a11y: ['Uses ordered list semantics and <time dateTime> elements'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Audit Feed',
    render: () => (
      <Timeline>
        <TimelineItem tone='done' title='Policy updated by @ada' timestamp='2m ago' dateTime='2026-12-29T10:00:00Z' meta='Registration set to invite-only.' />
        <TimelineItem tone='warn' title='Invite revoked' timestamp='1h ago' dateTime='2026-12-29T09:00:00Z' meta='Code TEAM-19 deactivated.' />
      </Timeline>
    )
  }
]
