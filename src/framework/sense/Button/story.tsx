import { Icon } from '../../ui/index.ts'
import { Button } from './index.tsx'

export const meta = {
  id: 'button',
  title: 'Button',
  group: 'Actions',
  status: 'stable',
  pattern: 'Button',
  summary: 'Action trigger across primary, accent, ghost, subtle, and danger variants.',
  tokens: ['--btn-bg', '--btn-fg', '--accent-soft', '--accent-ring', '--line', '--del-soft'],
  a11y: [
    'Defaults to type="button" unless action or href is set',
    '44px minimum hit target inside <=560px viewports',
    'Marks aria-busy while loading'
  ],
  keyboard: [
    { key: 'Enter / Space', action: 'Activate button' },
    { key: 'Tab', action: 'Move focus with visible outline' }
  ]
}

export const stories = [
  {
    id: 'variants',
    title: 'Variants',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content;align-items:center'>
        <Button variant='primary'>Primary</Button>
        <Button variant='accent'>Accent</Button>
        <Button variant='ghost'>Ghost</Button>
        <Button variant='subtle'>Subtle</Button>
        <Button variant='danger'>Danger</Button>
      </div>
    )
  },
  {
    id: 'sizes',
    title: 'Sizes',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content;align-items:center'>
        <Button size='sm' variant='ghost'>Small</Button>
        <Button size='md' variant='ghost'>Medium</Button>
        <Button size='lg' variant='ghost'>Large</Button>
      </div>
    )
  },
  {
    id: 'states',
    title: 'Disabled & Loading',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:8px;width:fit-content;align-items:center'>
        <Button variant='primary' disabled>Disabled</Button>
        <Button variant='ghost' loading>Saving</Button>
        <Button variant='accent' leading={<Icon name='plus' size={14} />}>New item</Button>
      </div>
    )
  }
]
