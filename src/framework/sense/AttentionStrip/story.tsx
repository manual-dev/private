import { AttentionStrip } from './index.tsx'

export const meta = {
  id: 'attention-strip',
  title: 'AttentionStrip',
  group: 'Feedback',
  status: 'stable',
  pattern: 'List',
  summary:
    'Conditional hairline stack surfacing actionable items only (renders nothing when empty).',
  tokens: [
    '--line-hair',
    '--warn',
    '--del',
    '--accent',
    '--ink',
    '--ink-2'
  ],
  a11y: ['Uses semantic list and pairs icon with actionable link'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Actionable Items',
    render: () => (
      <div data-s='wide'>
        <AttentionStrip
          items={[
            {
              id: '1',
              warn: true,
              title: '3 pending member approvals',
              detail: 'Oldest request waited 2 days.',
              href: '#users',
              actionLabel: 'Review'
            },
            {
              id: '2',
              del: true,
              title: 'Expired webhook signing token',
              detail:
                'Rotate credentials in settings to restore event delivery.',
              href: '#settings',
              actionLabel: 'Open'
            },
            {
              id: '3',
              accent: true,
              title: 'Quarterly theme audit ready',
              detail: 'All 59 themes passed contrast verification.',
              href: '#themes',
              actionLabel: 'Inspect'
            }
          ]}
        />
      </div>
    )
  }
]
