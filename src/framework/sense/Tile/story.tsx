import { Tile } from './index.tsx'

export const meta = {
  id: 'tile',
  title: 'Tile',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Link Card',
  summary:
    'Interactive navigation tile pairing an icon, title, concise description, and trailing metadata.',
  tokens: ['--surface', '--line-hair', '--row-tint', '--accent-ink'],
  a11y: [
    'Entire tile is a single native <a> target with clear hover and focus ring'
  ],
  keyboard: [{ key: 'Enter', action: 'Follow tile link' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Directory Grid',
    render: () => (
      <div data-s='grid-2'>
        <Tile
          href='#tokens'
          icon='palette'
          title='Design Tokens'
          description='Inspect all spacing, radius, type, and semantic color tokens.'
          meta='44 tokens'
        />
        <Tile
          href='#matrix'
          icon='grid-four'
          title='Theme Matrix'
          description='Compare every theme side-by-side for contrast and harmony.'
          meta='59 themes'
        />
      </div>
    )
  }
]
