import { AvatarGroup } from './index.tsx'

export const meta = {
  id: 'avatar-group',
  title: 'AvatarGroup',
  group: 'Identity',
  status: 'stable',
  pattern: 'Group',
  summary:
    'Overlapping avatar stack with crisp cutout borders and optional +N overflow chip.',
  tokens: ['--panel-bg', '--surface-2', '--line-strong', '--ink-2'],
  a11y: [
    'Include member names nearby or in an aria-label when showing presence'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'With Overflow Counter',
    render: () => (
      <div data-s='stack'>
        <AvatarGroup overflow={14}>
          <span data-s='avatar-chip'>AL</span>
          <span data-s='avatar-chip-done'>GH</span>
          <span data-s='avatar-chip-warn'>AT</span>
          <span data-s='avatar-chip'>MH</span>
        </AvatarGroup>
        <AvatarGroup overflow={3}>
          <span data-s='avatar-chip-done'>KJ</span>
          <span data-s='avatar-chip'>BL</span>
        </AvatarGroup>
      </div>
    )
  }
]
