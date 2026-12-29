import { AvatarBadge } from './index.tsx'

export const meta = {
  id: 'avatar-badge',
  title: 'AvatarBadge',
  group: 'Identity',
  status: 'stable',
  pattern: 'Status',
  summary: 'Presence dot designed for the corner badge slot of Avatar.',
  tokens: ['--live', '--warn', '--del', '--ink-3', '--panel-solid'],
  a11y: ['Accepts label for screen-reader presence description'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Presence States',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:12px;width:fit-content'>
        <AvatarBadge tone='online' label='Online' />
        <AvatarBadge tone='away' label='Away' />
        <AvatarBadge tone='busy' label='Busy' />
        <AvatarBadge tone='offline' label='Offline' />
      </div>
    )
  }
]
