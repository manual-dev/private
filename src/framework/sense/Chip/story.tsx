import { Chip } from './index.tsx'

export const meta = {
  id: 'chip',
  title: 'Chip',
  group: 'Actions',
  status: 'stable',
  pattern: 'Filter Chip',
  summary:
    'Interactive filter or tag chip supporting selected state, navigation links, and removable dismissal.',
  tokens: [
    '--accent-soft',
    '--accent-ink',
    '--accent-ring',
    '--row-tint',
    '--line'
  ],
  a11y: [
    'Uses aria-pressed for interactive toggle chips and aria-current for links'
  ],
  keyboard: [
    { key: 'Enter / Space', action: 'Toggle filter or activate chip' }
  ]
}

export const stories = [
  {
    id: 'filters',
    title: 'Filter Bar',
    render: () => (
      <div data-s='row-wrap'>
        <Chip selected>All topics</Chip>
        <Chip>Design systems</Chip>
        <Chip>Accessibility</Chip>
        <Chip>Typography</Chip>
        <Chip
          removable
          removeLabel='Remove CSS filter'
        >
          CSS
        </Chip>
        <Chip href='#themes'>Browse themes</Chip>
      </div>
    )
  }
]
