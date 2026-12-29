import { InlineStatus } from './index.tsx'

export const meta = {
  id: 'inline-status',
  title: 'InlineStatus',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Status',
  summary: 'Quiet dot plus short text label for live save or connection indicators.',
  tokens: ['--ink-2', '--accent', '--done', '--warn', '--del', '--live'],
  a11y: ['Always combines dot color with explicit readable status text'],
  keyboard: []
}

export const stories = [
  {
    id: 'states',
    title: 'States',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:14px;width:fit-content'>
        <InlineStatus tone='accent' label='Saving…' />
        <InlineStatus tone='done' label='Saved' />
        <InlineStatus tone='warn' label='Retrying' />
        <InlineStatus tone='del' label='Failed' />
        <InlineStatus tone='live' label='Live' />
      </div>
    )
  }
]
