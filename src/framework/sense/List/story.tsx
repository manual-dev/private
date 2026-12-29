import { List } from './index.tsx'

export const meta = {
  id: 'list',
  title: 'List',
  group: 'Data',
  status: 'stable',
  pattern: 'List',
  summary: 'Semantic ul/ol container across plain, divided, and interactive modes.',
  tokens: ['--line-hair', '--row-tint', '--space-1', '--space-2'],
  a11y: ['Preserves native list semantics for screen readers'],
  keyboard: []
}

export const stories = [
  {
    id: 'divided',
    title: 'Divided',
    render: () => (
      <List variant='divided'>
        <li style='padding:8px 0;color:var(--ink)'>First item</li>
        <li style='padding:8px 0;color:var(--ink)'>Second item</li>
        <li style='padding:8px 0;color:var(--ink)'>Third item</li>
      </List>
    )
  }
]
