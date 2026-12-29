import { AvatarGroup } from './index.tsx'

export const meta = {
  id: 'avatar-group',
  title: 'AvatarGroup',
  group: 'Identity',
  status: 'stable',
  pattern: 'Group',
  summary: 'Overlapping avatar cluster with optional +N overflow indicator.',
  tokens: ['--surface', '--ink-2', '--line-strong', '--r-pill'],
  a11y: ['Provides accessible label for overflow count'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <AvatarGroup overflow={6} ariaLabel='Active participants'>
        <span style='inline-size:28px;block-size:28px;border-radius:999px;background:var(--accent-soft);display:inline-grid;place-items:center;border:1px solid var(--line-strong);font-size:11px'>AL</span>
        <span style='inline-size:28px;block-size:28px;border-radius:999px;background:var(--done-soft);display:inline-grid;place-items:center;border:1px solid var(--line-strong);font-size:11px'>GH</span>
      </AvatarGroup>
    )
  }
]
