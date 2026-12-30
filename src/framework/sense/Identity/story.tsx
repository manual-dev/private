import { Badge } from '../Badge/index.tsx'
import { Identity } from './index.tsx'

export const meta = {
  id: 'identity',
  title: 'Identity',
  group: 'Identity',
  status: 'stable',
  pattern: 'List Item / Link',
  summary:
    'Avatar + name + handle/meta row across compact, default, and profile densities.',
  tokens: [
    '--ink',
    '--ink-2',
    '--accent-ink',
    '--space-2',
    '--space-3',
    '--space-4'
  ],
  a11y: [
    'Truncates overflow cleanly while preserving readable contrast'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Densities',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Identity
            density='compact'
            avatar={<span data-s='avatar-chip'>AL</span>}
            name='Ada Lovelace'
            meta='@ada'
          />
          <Identity
            density='default'
            avatar={<span data-s='avatar-chip-lg'>GH</span>}
            name='Grace Hopper'
            meta='@grace · Staff Engineer'
            trailing={<Badge done>Online</Badge>}
          />
          <Identity
            density='profile'
            avatar={<span data-s='avatar-chip-lg'>AT</span>}
            name='Alan Turing'
            meta='@alan · Research Lead · Joined 2024'
            href='#profile'
          />
        </div>
      </div>
    )
  }
]
