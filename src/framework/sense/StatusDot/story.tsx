import { StatusDot } from './index.tsx'

export const meta = {
  id: 'status-dot',
  title: 'StatusDot',
  group: 'Data',
  status: 'stable',
  pattern: 'Status',
  summary: 'Quiet 7px indicator dot with optional halo and subtle pulse.',
  tokens: ['--ink-3', '--accent', '--done', '--warn', '--del', '--live'],
  a11y: ['Always pair with visible label text so color is never the sole cue'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:14px;width:fit-content;align-items:center'>
        <StatusDot tone='neutral' label='Neutral' />
        <StatusDot tone='accent' halo label='Active' />
        <StatusDot tone='done' halo label='Healthy' />
        <StatusDot tone='warn' halo label='Warning' />
        <StatusDot tone='del' halo label='Error' />
        <StatusDot tone='live' halo pulse label='Live' />
      </div>
    )
  }
]
