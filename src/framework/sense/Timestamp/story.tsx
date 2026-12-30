import { Timestamp } from './index.tsx'

export const meta = {
  id: 'timestamp',
  title: 'Timestamp',
  group: 'Data',
  status: 'stable',
  pattern: 'Time',
  summary:
    'Semantic <time dateTime> formatter with tabular monospace styling.',
  tokens: ['--font-mono', '--text-xs', '--ink-3'],
  a11y: ['Always emits machine-readable dateTime attribute'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Timestamp
        value='2026-12-29T10:05:00Z'
        label='Dec 29, 2026 · 10:05'
      />
    )
  }
]
