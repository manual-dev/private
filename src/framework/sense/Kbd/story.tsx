import { Kbd } from './index.tsx'

export const meta = {
  id: 'kbd',
  title: 'Kbd',
  group: 'Typography',
  status: 'stable',
  pattern: 'Text',
  summary: 'Semantic keyboard shortcut keycap.',
  tokens: ['--font-mono', '--ink-2', '--surface', '--line'],
  a11y: ['Uses semantic <kbd> element'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Shortcut Combo',
    render: () => (
      <span style='display:inline-grid;grid-auto-flow:column;gap:4px;align-items:center'>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
    )
  }
]
