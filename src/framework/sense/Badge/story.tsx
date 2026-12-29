import { Badge } from './index.tsx'

export const meta = {
  id: 'badge',
  title: 'Badge',
  group: 'Data',
  status: 'stable',
  pattern: 'Status',
  summary: 'Compact tabular numeric count indicator for tabs, channels, and queues.',
  tokens: ['--row-tint', '--accent-soft', '--done-soft', '--del-soft', '--warn', '--live'],
  a11y: ['Include context text for screen readers when a count stands alone'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <Badge>12</Badge>
        <Badge tone='accent'>4</Badge>
        <Badge tone='done'>OK</Badge>
        <Badge tone='warn'>2</Badge>
        <Badge tone='del'>1</Badge>
        <Badge tone='live'>8</Badge>
      </div>
    )
  }
]
