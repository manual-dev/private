import { Well } from './index.tsx'

export const meta = {
  id: 'well',
  title: 'Well',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Recessed inset container for nested forms, previews, and grouped controls.',
  tokens: ['--input-well', '--line-faint', '--r-card'],
  a11y: ['Presentational inset surface'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Padding Sizes',
    render: () => (
      <div style='display:grid;gap:12px'>
        <Well padding='sm'>Small well</Well>
        <Well padding='md'>Medium well</Well>
        <Well padding='lg'>Large well</Well>
      </div>
    )
  }
]
