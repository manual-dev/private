import { StatusDot } from './index.tsx'

export const meta = {
  id: 'status-dot',
  title: 'StatusDot',
  group: 'Status',
  status: 'stable',
  pattern: 'Status',
  summary:
    'Minimal semantic status dot using bare boolean tones, optional halo ring, and live pulse animation.',
  tokens: [
    '--done',
    '--warn',
    '--del',
    '--live',
    '--accent',
    '--ink-3'
  ],
  a11y: ['Provide label whenever the dot conveys standalone status'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones, Halo & Pulse',
    render: () => (
      <div data-s='row-lg'>
        <StatusDot
          neutral
          label='Idle'
        />
        <StatusDot
          accent
          label='Active'
        />
        <StatusDot
          done
          halo
          label='Healthy'
        />
        <StatusDot
          warn
          halo
          label='Degraded'
        />
        <StatusDot
          del
          halo
          label='Offline'
        />
        <StatusDot
          live
          halo
          pulse
          label='Live broadcast'
        />
      </div>
    )
  }
]
