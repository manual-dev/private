import { Timeline, TimelineItem } from './index.tsx'

export const meta = {
  id: 'timeline',
  title: 'Timeline',
  group: 'Data',
  status: 'stable',
  pattern: 'List',
  summary:
    'Vertical hairline <ol> with bare boolean semantic category dots and <time> metadata.',
  tokens: [
    '--line-hair',
    '--accent',
    '--done',
    '--warn',
    '--del',
    '--ink-3'
  ],
  a11y: ['Uses ordered list semantics and <time dateTime> elements'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Audit Feed',
    render: () => (
      <div data-s='wide'>
        <Timeline>
          <TimelineItem
            done
            title='Policy updated by @ada'
            timestamp='2m ago'
            dateTime='2026-12-29T10:00:00Z'
            meta='Registration set to invite-only.'
          />
          <TimelineItem
            accent
            title='Theme palette published'
            timestamp='24m ago'
            dateTime='2026-12-29T09:38:00Z'
            meta='59 themes passed WCAG 2.2 AA contrast audit.'
          />
          <TimelineItem
            warn
            title='Invite revoked'
            timestamp='1h ago'
            dateTime='2026-12-29T09:00:00Z'
            meta='Code TEAM-19 deactivated by @grace.'
          />
          <TimelineItem
            del
            title='Webhook delivery failed'
            timestamp='3h ago'
            dateTime='2026-12-29T07:00:00Z'
            meta='Endpoint returned 401 Unauthorized.'
          />
        </Timeline>
      </div>
    )
  }
]
