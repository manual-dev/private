import { Chip } from './index.tsx'

export const meta = {
  id: 'chip',
  title: 'Chip',
  group: 'Data',
  status: 'stable',
  pattern: 'Button / Link',
  summary: 'Interactive filter or removable chip supporting link and action forms.',
  tokens: ['--r-pill', '--line', '--accent-soft', '--accent-ring', '--accent-ink'],
  a11y: ['Sets aria-pressed for button chips and aria-current for link chips'],
  keyboard: [{ key: 'Enter / Space', action: 'Toggle or remove chip' }]
}

export const stories = [
  {
    id: 'default',
    title: 'States',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content'>
        <Chip>All topics</Chip>
        <Chip selected>Design</Chip>
        <Chip selected removable removeLabel='Remove Performance filter'>Performance</Chip>
      </div>
    )
  }
]
