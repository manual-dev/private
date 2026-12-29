import { Notice } from './index.tsx'

export const meta = {
  id: 'notice',
  title: 'Notice',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Alert / Status',
  summary: 'Inline feedback banner pairing icon, title, message, and appropriate live role.',
  tokens: ['--accent-soft', '--done-soft', '--del-soft', '--warn', '--ink', '--ink-2'],
  a11y: ['Uses role="alert" for destructive errors and role="status" for polite updates'],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'Tones',
    render: () => (
      <div style='display:grid;gap:10px'>
        <Notice tone='accent' title='Heads up'>Changes apply immediately to new sessions.</Notice>
        <Notice tone='done' title='Saved'>Workspace policies have been updated.</Notice>
        <Notice tone='warn' title='Review needed'>Two invites expire within 24 hours.</Notice>
        <Notice tone='del' title='Action failed'>Could not revoke that session. Try again.</Notice>
      </div>
    )
  }
]
